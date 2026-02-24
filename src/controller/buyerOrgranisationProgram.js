const BuyerOrgProgramService = require('../service/buyerOrganisationProgram');
const Reports = require('./reports');
const { responseHandler } = require('../utils/response');
const SUCCESS_CODES = require('../constant/successMessage');
const ERROR_CODES = require('../constant/errorMessages');
const CustomError = require('../utils/error');
const { filterProgramData, getProgram } = require('../helper/programHelper');
const { deepCopy } = require('../utils/generalFunc');

class BuyerOrganisationProgram {
  static async getBuyerDashboardInsights(req, res, next) {
    try {
      const { body } = req;

      const result =
        await BuyerOrgProgramService.getBuyerOrganisationProgramsByMonthFilter(
          body.filters
        );

      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async getBuyerOrganisationPrograms(req, res, next) {
    try {
      const { body } = req;

      const result = await BuyerOrgProgramService.getBuyerOrganisationPrograms(
        body.filters
      );
      if (!result || !result.items || result.items.length === 0) {
        return responseHandler({
          response: res,
          ...SUCCESS_CODES.DEFAULT,
          result: {},
          isSuccess: true,
        });
      }
      const {
        outcomeReport,
        beneficiaryReport,
        footprintReport,
        countriesReport,
      } = BuyerOrganisationProgram.calculateAndFilterProgramReport(
        result,
        next,
        body
      );

      const programs = filterProgramData(result);

      const finalResult = {
        ...footprintReport,
        ...beneficiaryReport.beneficiaryReport,
        ...outcomeReport,
        ...countriesReport.countriesReport,
        programs,
      };
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: finalResult,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static calculateAndFilterProgramReport(result, next, body) {
    return BuyerOrganisationProgram.generateProgramReport(result, next, body);
  }

  static generateProgramReport(result, next, body) {
    const {
      outcomeReport,
      beneficiaryReport,
      footprintReport,
      countriesReport,
    } = Reports.programsMasterReport(
      result,
      body.filters.location,
      {
        ageCategory: body.filters.ageCategory,
        genderCategory: body.filters.genderCategory,
        additionalCategory: body.filters.additionalCategory,
      },
      next
    );
    return {
      footprintReport,
      beneficiaryReport,
      countriesReport,
      outcomeReport,
    };
  }

  static async findAndUpdatePrograms(
    reqbody,
    updatedPrograms,
    resultOrgData,
    portfolio,
    orderId
  ) {
    const updatedOrgData = deepCopy(resultOrgData);

    updatedPrograms.forEach((program) => {
      const matchingDbProgIndex = updatedOrgData?.program.findIndex(
        (dbOrgProg) => dbOrgProg?.id === program?.id
      );

      const buyerId = reqbody.buyer.id;

      if (matchingDbProgIndex !== -1) {
        const matchingDbProg = updatedOrgData.program[matchingDbProgIndex];

        const buyerExists = matchingDbProg.buyer.find(
          (buyer) => buyer.id === buyerId
        );

        if (!buyerExists) {
          matchingDbProg.buyer.push({
            id: buyerId,
            purchases: [
              {
                no_of_units: program.units_purchased,
                total_cost: program.ppo * program.units_purchased,
                date: new Date().toISOString(),
                orderId,
              },
            ],
            buyer_total_units: program.units_purchased,
            buyer_total_spending: program.ppo * program.units_purchased,
          });
        } else {
          buyerExists.purchases.push({
            no_of_units: program.units_purchased,
            total_cost: program.ppo * program.units_purchased,
            date: new Date().toISOString(),
            orderId,
          });
          buyerExists.buyer_total_units += program.units_purchased;
          buyerExists.buyer_total_spending +=
            program.ppo * program.units_purchased;
        }

        matchingDbProg.total_outcome += program.units_purchased;
        matchingDbProg.total_spending += program.ppo * program.units_purchased;

        updatedOrgData.program[matchingDbProgIndex] = matchingDbProg;
      } else {
        updatedOrgData.program.push(
          getProgram(program, buyerId, portfolio, orderId)
        );
      }
    });

    return updatedOrgData;
  }

  static async revertBOPData(reqbody, bopData, defaultPortfolio, orderId) {
    /* create deep copy of buyerOrganisationPrograms object */
    const deepCopyBopData = deepCopy(bopData);
    let modifyDefault = false;
    reqbody.program.forEach((program) => {
      /* Find the index of program object from buyerorganisationPrograms.program array by programId */
      const programIndex = deepCopyBopData?.program.findIndex(
        (pgm) => pgm?.id === program?.id
      );
      const buyerId = reqbody.buyer.id;
      if (programIndex === -1) {
        /* The program must exist. Otherwise, there is a problem with data consistency */
        throw new CustomError(ERROR_CODES.INCONSISTANCY_ISSUE);
      }
      /* Find the program object from buyerorganisationPrograms.program array by programId */
      const bopProgram = deepCopyBopData.program[programIndex];
      /* find the buyer and its index from buyer array based on buyerId */
      const buyer = bopProgram.buyer.find((item) => item.id === buyerId);
      const buyerIndex = bopProgram.buyer.findIndex(
        (item) => item.id === buyerId
      );
      /* Buyer must exist. otherwise, there must be some issue with data consistency */
      if (!buyer) {
        throw new CustomError(ERROR_CODES.INCONSISTANCY_ISSUE);
      }
      if (buyerIndex === -1) {
        throw new CustomError(ERROR_CODES.INCONSISTANCY_ISSUE);
      }
      /* Find the particular purchase record and its index that is to be reverted with orderId */
      const order = buyer.purchases.find((item) => item.orderId === orderId);
      if (!order) {
        throw new CustomError(ERROR_CODES.INCONSISTANCY_ISSUE);
      }
      const orderIndex = buyer.purchases.findIndex(
        (item) => item.orderId === orderId
      );
      if (orderIndex === -1) {
        throw new CustomError(ERROR_CODES.INCONSISTANCY_ISSUE);
      }
      /* remove the order record from purchases array */
      buyer.purchases.splice(orderIndex, 1);
      /* revert the stats for buyer */
      buyer.buyer_total_units -= order.no_of_units;
      buyer.buyer_total_spending -= order.total_cost;

      /* we just removed the purchased record from buyer's purchases and reverted the stats. If the purchases array becomes empty or stats becoe zero, we will delete the whole buyer as it was the only record of this buyer in the program */
      if (buyer.purchases.length === 0 || buyer.buyer_total_units === 0) {
        bopProgram.buyer.splice(buyerIndex, 1); // remove the buyer object
      }
      /* revert the stats for the program */
      bopProgram.total_outcome -= order.no_of_units;
      bopProgram.total_spending -= order.total_cost;

      /* if upon deletion of buyer's whole object, the buyer array becomes empty, it means there was this only byer in this program. so, we will delete the whole program from buyerOrganisationPrograms.program array */
      if (bopProgram.buyer.length === 0 || bopProgram.total_outcome === 0) {
        deepCopyBopData.program.splice(programIndex, 1);
        /* if we are removing the whole program from the buyerOrganisationPrograms data, it means that this program no longer exists in this organisation. so, we also remove it from the Default portfolio of this organisation */
        const pIndex = defaultPortfolio.program.findIndex(
          (item) => item === bopProgram.id
        );
        defaultPortfolio.program.splice(pIndex, 1);
        /* this flag will be used to update the default portfolio program array in database if it is true */
        modifyDefault = true;
      } else {
        /* in normal case, we will replace the updated program with updated stats and purchase records in the buyerOrganisationProgram */
        deepCopyBopData.program[programIndex] = bopProgram;
      }
    });

    return {
      revertedBopData: deepCopyBopData,
      defaultPortfolio,
      modifyDefault,
    };
  }

  static async revertBOPDataTransferOutcomes(
    reqbody,
    bopData,
    defaultPortfolio
  ) {
    /* create deep copy of buyerOrganisationPrograms object */
    const deepCopyBopData = deepCopy(bopData);
    let modifyDefault = false;
    reqbody.program.forEach((program) => {
      /* Find the index of program object from buyerorganisationPrograms.program array by programId */
      const programIndex = deepCopyBopData?.program.findIndex(
        (pgm) => pgm?.id === program?.id
      );
      const buyerId = reqbody.buyer.id;
      if (programIndex === -1) {
        /* The program must exist. Otherwise, there is a problem with data consistency */
        throw new CustomError(ERROR_CODES.PROGRAMS_NOT_PURCHASED);
      }
      /* Find the program object from buyerorganisationPrograms.program array by programId */
      const bopProgram = deepCopyBopData.program[programIndex];
      /* find the buyer and its index from buyer array based on buyerId */
      let buyer = bopProgram.buyer.find((item) => item.id === buyerId);
      /* Buyer must exist. otherwise, there must be some issue with data consistency */
      if (!buyer)
        // try with order id as null
        buyer = bopProgram.buyer.find(
          (item) => item.purchases[0].orderId === null
        );

      if (!buyer) {
        [buyer] = bopProgram.buyer;
      }
      const buyerIndex = bopProgram.buyer.findIndex(
        (item) => item.id === buyer.id
      );

      if (buyerIndex === -1) {
        throw new CustomError(ERROR_CODES.INCONSISTANCY_ISSUE);
      }
      /* Find the particular purchase record and its index that is to be reverted with orderId */
      const orders = buyer.purchases;
      if (!orders) {
        throw new CustomError(ERROR_CODES.INCONSISTANCY_ISSUE);
      }
      let totalOutcomes = 0;
      // let totalSpending = 0;
      if (orders.length === 0) {
        throw new CustomError(ERROR_CODES.INCONSISTANCY_ISSUE);
      }
      orders.forEach((order) => {
        totalOutcomes += order.no_of_units;
        // totalSpending += order.total_cost;
      });

      if (totalOutcomes !== buyer.buyer_total_units) {
        throw new CustomError(ERROR_CODES.INCONSISTANCY_ISSUE);
      }

      const unitsPurchased = reqbody.program.find(
        (item) => item.id === bopProgram.id
      )?.units_purchased;

      if (totalOutcomes < unitsPurchased)
        throw new CustomError(ERROR_CODES.INSUFFICIENT_BALANCE);

      buyer.purchases = [
        {
          no_of_units: buyer.buyer_total_units - unitsPurchased,
          total_cost:
            buyer.buyer_total_spending - unitsPurchased * bopProgram.cpo,
          date: new Date(Date.now()),
          orderId: null,
        },
      ];

      buyer.buyer_total_units -= unitsPurchased;
      buyer.buyer_total_spending -= unitsPurchased * bopProgram.cpo;

      /* we just removed the purchased record from buyer's purchases and reverted the stats. If the purchases array becomes empty or stats becoe zero, we will delete the whole buyer as it was the only record of this buyer in the program */
      if (buyer.purchases.length === 0 || buyer.buyer_total_units === 0) {
        bopProgram.buyer.splice(buyerIndex, 1); // remove the buyer object
      }
      /* revert the stats for the program */
      bopProgram.total_outcome -= unitsPurchased;
      bopProgram.total_spending -= unitsPurchased * bopProgram.cpo;

      /* if upon deletion of buyer's whole object, the buyer array becomes empty, it means there was this only byer in this program. so, we will delete the whole program from buyerOrganisationPrograms.program array */
      if (bopProgram.buyer.length === 0 || bopProgram.total_outcome === 0) {
        deepCopyBopData.program.splice(programIndex, 1);
        /* if we are removing the whole program from the buyerOrganisationPrograms data, it means that this program no longer exists in this organisation. so, we also remove it from the Default portfolio of this organisation */
        const pIndex = defaultPortfolio.program.findIndex(
          (item) => item === bopProgram.id
        );
        defaultPortfolio.program.splice(pIndex, 1);
        /* this flag will be used to update the default portfolio program array in database if it is true */
        modifyDefault = true;
      } else {
        /* in normal case, we will replace the updated program with updated stats and purchase records in the buyerOrganisationProgram */
        deepCopyBopData.program[programIndex] = bopProgram;
      }
    });

    return {
      revertedBopData: deepCopyBopData,
      defaultPortfolio,
      modifyDefault,
    };
  }

  static async replaceBuyerOrgDoc(updatedData) {
    const result = await BuyerOrgProgramService.updateBuyerOrgDoc(updatedData);
    return result;
  }

  static async addBuyerProgram(buyerProgram) {
    try {
      const result = await BuyerOrgProgramService.addBuyerProgram(buyerProgram);
      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getBuyerFilter(req, res, next) {
    try {
      const result =
        await BuyerOrgProgramService.getBuyerOrganisationProgramFilter(
          req.query.organisationId
        );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async getBuyerPrograms(organisationId) {
    const result =
      await BuyerOrgProgramService.getBuyerPrograms(organisationId);
    return result;
  }

  static async getBuyerProgramsByProgramIds(programIds, organisationId, next) {
    try {
      const result = await BuyerOrgProgramService.getBuyerProgramsByProgramIds(
        programIds,
        organisationId
      );

      return result;
    } catch (error) {
      next(error);
      return null;
    }
  }

  static async deleteBuyerOrgProgram(id) {
    try {
      const result = await BuyerOrgProgramService.deleteBuyerOrgProgram(id);

      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async reportCsvData(req, res, next) {
    try {
      const result = await BuyerOrgProgramService.reportCsvData({
        id: req.headers.loggedUser.organisation.id,
      });
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async addPortfolioToBuyerOrganisationPrograms(
    organisationId,
    programIds,
    portfolioId
  ) {
    try {
      await BuyerOrgProgramService.addPortfolioToBuyerOrganisationPrograms(
        organisationId,
        programIds,
        portfolioId
      );
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async updatePortfolioInBuyerOrganisationPrograms(
    organisationId,
    portfolioId,
    oldProgramIds,
    programIds
  ) {
    try {
      await BuyerOrgProgramService.updatePortfolioInBuyerOrganisationPrograms(
        organisationId,
        portfolioId,
        oldProgramIds,
        programIds
      );
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async findAndUpdateProgramsOutcomeTransfer(
    reqbody,
    updatedPrograms,
    resultOrgData,
    portfolio,
    orderId
  ) {
    const updatedOrgData = deepCopy(resultOrgData);
    updatedPrograms.forEach((program) => {
      const matchingDbProgIndex = updatedOrgData?.program.findIndex(
        (dbOrgProg) => dbOrgProg?.id === program?.id
      );
      const buyerId = reqbody.buyer.id;
      if (matchingDbProgIndex !== -1) {
        const matchingDbProg = updatedOrgData.program[matchingDbProgIndex];
        const buyerExists = matchingDbProg.buyer.find(
          (buyer) => buyer.id === buyerId
        );
        if (!buyerExists) {
          matchingDbProg.buyer.push({
            id: buyerId,
            purchases: [
              {
                no_of_units: program.units_purchased,
                total_cost: program.ppo * program.units_purchased,
                date: new Date().toISOString(),
                orderId,
              },
            ],
            buyer_total_units: program.units_purchased,
            buyer_total_spending: program.ppo * program.units_purchased,
          });
        } else {
          buyerExists.purchases.push({
            no_of_units: program.units_purchased,
            total_cost: program.ppo * program.units_purchased,
            date: new Date().toISOString(),
            orderId,
          });
          buyerExists.buyer_total_units += program.units_purchased;
          buyerExists.buyer_total_spending +=
            program.ppo * program.units_purchased;
        }
        matchingDbProg.total_outcome += program.units_purchased;
        matchingDbProg.total_spending += program.ppo * program.units_purchased;
        updatedOrgData.program[matchingDbProgIndex] = matchingDbProg;
      } else {
        updatedOrgData.program.push(
          getProgram(program, buyerId, portfolio, orderId)
        );
      }
    });
    return updatedOrgData;
  }

  static async replaceBuyerOrgDocOutcomeTransfer(updatedData) {
    const result = await BuyerOrgProgramService.updateBuyerOrgDoc(updatedData);
    return result;
  }
}

module.exports = BuyerOrganisationProgram;
