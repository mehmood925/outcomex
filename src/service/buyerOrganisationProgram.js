const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const BuyerOrganisationDal = require('../dal/buyerOrganisationProgram');
const PortfolioDal = require('../dal/portfolio');
const processCsvData = require('../utils/csvDataProcessor');

class BuyerOrganisationProgram {
  static async getBuyerOrganisationProgramsByMonthFilter(filters) {
    return BuyerOrganisationDal.getBuyerOrganisationProgramsByMonthFilter(
      filters
    );
  }

  static async getBuyerOrganisationPrograms(filters) {
    return BuyerOrganisationDal.getBuyerOrganisationPrograms(filters);
  }

  static async addBuyerProgram(buyerProgram) {
    const result = await BuyerOrganisationDal.create(buyerProgram);
    return result;
  }

  static async updateBuyerOrgDoc(updatedDocument) {
    const result =
      await BuyerOrganisationDal.updateBuyerOrgDoc(updatedDocument);
    return result;
  }

  static async getBuyerOrganisationProgramFilter(orgId) {
    const buyerProg = await BuyerOrganisationDal.getBuyerProgramsById(orgId);
    const { impactAreas, beneficiaryTypes, portfolioIds } =
      BuyerOrganisationProgram.getFilteredData(buyerProg);
    const portfolio = await PortfolioDal.getPortfoliosByIds(
      Array.from(portfolioIds)
    );
    return {
      impactAreas: [...impactAreas],
      beneficiaryTypes: [...beneficiaryTypes],
      portfolio: [...portfolio],
    };
  }

  static getFilteredData(buyerProg) {
    const impactAreas = new Set();
    const beneficiaryTypes = new Set();
    const portfolioIds = new Set();
    buyerProg?.forEach((buyerProgItem) => {
      buyerProgItem.program.forEach((programItem) => {
        impactAreas.add(programItem?.program_primary_impact_area);
        beneficiaryTypes.add(programItem.beneficiary_type);
        programItem.portfolio.forEach((eachPortfolioId) => {
          portfolioIds.add(eachPortfolioId);
        });
      });
    });
    return { impactAreas, beneficiaryTypes, portfolioIds };
  }

  static async getBuyerPrograms(organisationId) {
    const result = await BuyerOrganisationDal.getBuyerPrograms(organisationId);
    return result;
  }

  static async deleteBuyerOrgProgram(id) {
    const result = await BuyerOrganisationDal.deleteBuyerOrgProgram(id);
    return result;
  }

  static async getBuyerProgramsByProgramIds(programIds, organisationId) {
    const result = await BuyerOrganisationDal.getBuyerProgramsByProgramIds(
      programIds,
      organisationId
    );

    return result;
  }

  static async getAllBuyerOrganisationsAverageAnnualSpend(totalOrganisations) {
    const buyerOrgPrograms = await BuyerOrganisationDal.getAnnualSpend();
    return buyerOrgPrograms[0]?.averageAnnualSpend
      ? buyerOrgPrograms[0]?.averageAnnualSpend / totalOrganisations
      : 0;
  }

  static async reportCsvData(params) {
    let purchasedPrograms = await BuyerOrganisationDal.reportCsvData(params);
    purchasedPrograms = purchasedPrograms?.shift();
    const organisationId = purchasedPrograms?.buyer_organisation?.id;
    const organisationName = purchasedPrograms?.buyer_organisation?.title;
    const data = purchasedPrograms
      ? await processCsvData({
          purchasedPrograms,
          organisationId,
          organisationName,
        })
      : [];
    const overview = [];
    const beneficiariess = [];
    const locations = [];
    const implementations = [];
    data?.map((item) => {
      overview.push(item?.overview);
      item?.beneficiaries.map((beneficiary) => {
        beneficiariess.push(beneficiary);
        return true;
      });
      item?.location.map((location) => {
        locations.push(location);
        return true;
      });
      implementations.push(item?.implementation);
      return true;
    });
    return {
      overview,
      beneficiaries: beneficiariess,
      location: locations,
      implementation: implementations,
    };
  }

  static async addPortfolioToBuyerOrganisationPrograms(
    organisationId,
    programIds,
    portfolioId
  ) {
    const buyerOrganisationPrograms =
      await BuyerOrganisationDal.getBuyerProgramsById(organisationId);
    BuyerOrganisationProgram.handleAllProgramsAddition(
      buyerOrganisationPrograms[0],
      programIds,
      portfolioId
    );
    await BuyerOrganisationDal.addPortfolioToBuyerOrganisationPrograms(
      buyerOrganisationPrograms[0]
    );
    return true;
  }

  static handleAllProgramsRemoval(
    buyerOrganisationPrograms,
    oldProgramIds,
    portfolioId
  ) {
    buyerOrganisationPrograms.program.forEach((program) => {
      if (oldProgramIds.includes(program.id)) {
        program.portfolio = program.portfolio.filter(
          (id) => id !== portfolioId
        );
      }
    });
  }

  static handleAllProgramsAddition(
    buyerOrganisationPrograms,
    programIds,
    portfolioId
  ) {
    buyerOrganisationPrograms.program.forEach((program) => {
      if (
        programIds.includes(program.id) &&
        !program.portfolio.includes(portfolioId)
      ) {
        program.portfolio.push(portfolioId);
      }
    });
  }

  static handleProgramsUpdation(
    buyerOrganisationPrograms,
    oldProgramIds,
    programIds,
    portfolioId
  ) {
    BuyerOrganisationProgram.handleAllProgramsRemoval(
      buyerOrganisationPrograms,
      oldProgramIds,
      portfolioId
    );
    BuyerOrganisationProgram.handleAllProgramsAddition(
      buyerOrganisationPrograms,
      programIds,
      portfolioId
    );
  }

  static async updatePortfolioInBuyerOrganisationPrograms(
    organisationId,
    portfolioId,
    oldProgramIds,
    programIds
  ) {
    const buyerOrganisationPrograms =
      await BuyerOrganisationDal.getBuyerProgramsById(organisationId);
    if (!buyerOrganisationPrograms) {
      throw new CustomError(ERROR_CODES.ORGANISATION_NOT_FOUND);
    }
    switch (true) {
      case programIds.length > 0 && !oldProgramIds.length:
        BuyerOrganisationProgram.handleAllProgramsAddition(
          buyerOrganisationPrograms[0],
          programIds,
          portfolioId
        );
        break;
      case oldProgramIds.length > 0 && !programIds.length:
        BuyerOrganisationProgram.handleAllProgramsRemoval(
          buyerOrganisationPrograms[0],
          oldProgramIds,
          portfolioId
        );
        break;
      case oldProgramIds.length > 0 && programIds.length > 0:
        BuyerOrganisationProgram.handleProgramsUpdation(
          buyerOrganisationPrograms[0],
          oldProgramIds,
          programIds,
          portfolioId
        );
        break;
      default:
        break;
    }
    buyerOrganisationPrograms[0] =
      await BuyerOrganisationDal.addPortfolioToBuyerOrganisationPrograms(
        buyerOrganisationPrograms[0]
      );
    return true;
  }

  static async softDeleteOrganisation(documentId) {
    try {
      await BuyerOrganisationDal.updateByPatch(
        documentId,
        'buyer_organisation/is_deleted',
        true
      );
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByIndex(key, value) {
    const result = await BuyerOrganisationDal.getByIndex(key, value);
    if (!result) throw new CustomError(ERROR_CODES.NOT_FOUND);
    return result;
  }

  static async listBuyerPurchasedOutcomes(params) {
    const result =
      await BuyerOrganisationDal.listBuyerPurchasedOutcomes(params);
    return result;
  }
}

module.exports = BuyerOrganisationProgram;
