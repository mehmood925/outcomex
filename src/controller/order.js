const { v4: uuidv4 } = require('uuid');
const { responseHandler } = require('../utils/response');
const SUCCESS_CODES = require('../constant/successMessage');
const ERROR_CODES = require('../constant/errorMessages');
const CustomError = require('../utils/error');
const OrderService = require('../service/order');
const BuyerOrganisationProgram = require('./buyerOrgranisationProgram');
const BuyerOrganisationProgramService = require('../service/buyerOrganisationProgram');
const ProgramDal = require('../dal/program');
const { getProgram } = require('../helper/programHelper');

const ProgramController = require('./program');
const ProgramService = require('../service/program');
const InvitationUtils = require('../utils/invitationUtils');
const UserService = require('../service/user');
const TaskService = require('../service/task');
const {
  verifyUserExistsInSystem,
  verifyUserTerms,
} = require('../utils/userUtils');
const {
  SETTLE_TRANSACTION,
  ORDER_INITIATED,
  SETTLED,
} = require('../constant/constants');
const PortfolioService = require('../service/portfolio');
const OrganisationService = require('../service/organisation');
const NotificationUtils = require('../utils/notificationUtils');
const {
  validatePrograms,
  validateNormalOrder,
  validateReverseOrder,
} = require('../utils/orderUtility');
const PortfolioController = require('./portfolio');
const ProducerEmailUtils = require('../utils/producerEmailUtils');
const OXAdminEmailUtils = require('../utils/oxAdminEmailUtils');

class OrderController {
  static async listOrderHistory(req, res, next) {
    try {
      const result = await OrderService.listOrderHistory(
        req.headers.loggedUser.organisation.id,
        req.body?.pageSize,
        req.body?.pageNumber,
        req.body?.key,
        req.body?.filters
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

  static async filtersListOrderHistory(req, res, next) {
    try {
      const result = await OrderService.filtersListOrderHistory(
        req.headers.loggedUser.organisation.id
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

  static prepareOrderInitiationNotification(programs) {
    return programs.map((program) => ({
      title: program.title,
      noOfOutcomes: program.units_purchased,
      outcome: program.primary_outcome_info.program_primary_outcome_name,
    }));
  }

  static async placeOrder(req, res, next) {
    try {
      const loggedUser = {
        id: req.headers.loggedUser.id,
        name: req.headers.loggedUser.name,
        email: req.headers.loggedUser.email,
        role: req.headers.loggedUser.role,
      };
      const userOrg = {
        id: req.headers.loggedUser.organisation.id,
        title: req.headers.loggedUser.organisation.title,
      };
      const userExists = await UserService.getByIndex(
        'email',
        loggedUser.email
      );
      verifyUserExistsInSystem(userExists);
      verifyUserTerms(userExists);
      const organisation = await OrganisationService.getByIndex(
        'id',
        userOrg.id
      );
      const programIds = req.body.program.map(({ id }) => id);
      const programsFromDb = await ProgramController.getPrograms(programIds);
      const programsToUpdate = await OrderController.mergeProgramsWithUnits(
        programsFromDb,
        req.body.program
      );
      const pgms = programsToUpdate.map((program) => {
        program.available_units -= program.units_purchased;
        if (program.available_units < 0) {
          throw new CustomError(ERROR_CODES.INSUFFICIENT_BALANCE);
        }
        program.outcomeAchieved += program.units_purchased;
        return {
          id: program.id,
          available_units: program.available_units,
          outcomeAchieved: program.outcomeAchieved,
        };
      });
      await OrderController.updatePrograms(pgms);
      const orderDetails = OrderController.prepareOrderDetails(
        req.body.program,
        loggedUser,
        await OrderController.mergeProgramsWithUnits(
          programsFromDb,
          req.body.program
        ),
        organisation
      );
      orderDetails.isOutcomeTransferOrder = false;
      orderDetails.isNormalOrder = false;
      await OrderService.placeOrder(orderDetails);
      const task = await OrderController.prepareTaskDetails({
        orderDetails,
        buyer: loggedUser,
        organisation: {
          id: organisation.id,
          title: organisation.title,
          type: organisation.type,
          is_deleted: organisation.is_deleted,
        },
      });
      await TaskService.createTask(task);
      const url = req.get('origin') || req.get('host');
      await OrderController.sendEmailToOxAdmin(url, organisation);
      const mergedPrograms = await OrderController.mergeProgramsWithUnits(
        programsFromDb,
        req.body.program
      );
      const outcomesDetail =
        OrderController.prepareOrderInitiationNotification(mergedPrograms);
      await OrderController.updatePrograms(programsToUpdate);
      InvitationUtils.buyerTransactionInitiationEmail(loggedUser.email, req);

      OrderController.sendTransactionInitiationEmailToProducer(
        mergedPrograms,
        req
      );
      const sellerOrganisation = await OrganisationService.getByIndex(
        'id',
        programsFromDb[0].organisation.id
      );
      NotificationUtils.orderInitiated(
        loggedUser.id,
        outcomesDetail,
        sellerOrganisation?.logo
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async sendEmailToOxAdmin(url, organisation) {
    const oxAdmins = await UserService.getOxAdmins();
    OXAdminEmailUtils.sendOxAdminTranactionInitiatedEmail(
      OXAdminEmailUtils.compileEmails(oxAdmins),
      url,
      organisation.title
    );
  }

  static sendTransactionInitiationEmailToProducer(mergedPrograms, req) {
    mergedPrograms.forEach((program) => {
      if (program.producer?.email) {
        ProducerEmailUtils.sendProducerTransactionInitiatedEmail(
          program.producer.email,
          req,
          program.id,
          program.units_purchased,
          program.organisation.title
        );
      }
    });
  }

  static async addBuyerOrgPrograms(req, programfromDB, portfolio, orderId) {
    const buyerOrganisationId = req.body.organisation.id;
    const buyerPrograms =
      await BuyerOrganisationProgram.getBuyerPrograms(buyerOrganisationId);
    if (!buyerPrograms?.length) {
      const organisation = await OrganisationService.getByIndex(
        'id',
        buyerOrganisationId
      );
      await OrderController.createNewBuyerOrgPrograms(
        req,
        programfromDB,
        portfolio,
        orderId,
        organisation
      );
    } else {
      const updatedPrograms = await OrderController.mergeProgramsWithUnits(
        programfromDB,
        req.body.program
      );
      const updatedOrgData =
        await BuyerOrganisationProgram.findAndUpdatePrograms(
          req?.body,
          updatedPrograms,
          buyerPrograms[0],
          portfolio,
          orderId
        );
      await BuyerOrganisationProgram.replaceBuyerOrgDoc(updatedOrgData);
    }
  }

  static async revertBuyerOrgPrograms(req, defaultPortfolio, orderId) {
    const buyerOrganisationId = req.body.organisation.id;
    const buyerPrograms =
      await BuyerOrganisationProgram.getBuyerPrograms(buyerOrganisationId);
    const bopData = buyerPrograms[0];
    if (!bopData) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }
    const response = await BuyerOrganisationProgram.revertBOPData(
      req.body,
      bopData,
      defaultPortfolio,
      orderId
    );
    if (response.revertedBopData.program.length === 0) {
      /* if the there was only one settled order for an organisation and it got cancelled, it means the program array is now empty. so, we will delete the whole BOP object from db */
      /* and we will also delete all programs from default portfolio */
      await BuyerOrganisationProgram.deleteBuyerOrgProgram(
        response.revertedBopData.id
      );
      defaultPortfolio.program = [];
      await PortfolioService.updateDefaultPortfolioPrograms(defaultPortfolio);
    } else {
      /* normal case, the reverted programs will be saved in database */
      await BuyerOrganisationProgram.replaceBuyerOrgDoc(
        response.revertedBopData
      );
      if (response.modifyDefault) {
        /* we will update the default portfolio programs if the flag is true */
        await PortfolioService.updateDefaultPortfolioPrograms(defaultPortfolio);
      }
    }
    return null;
  }

  static async createNewBuyerOrgPrograms(
    req,
    programfromDB,
    portfolio,
    orderId,
    organisation
  ) {
    const mergedProgram = await OrderController.mergeProgramsWithUnits(
      programfromDB,
      req.body.program
    );
    const buyerOrgData = OrderController.prepareNewBuyerOrganizationData(
      req,
      mergedProgram,
      portfolio,
      orderId,
      organisation
    );
    await BuyerOrganisationProgram.addBuyerProgram(buyerOrgData);
  }

  static prepareOrderDetails(program, loggedUser, programfromDB, organisation) {
    return {
      id: uuidv4(),
      user: loggedUser,
      user_organisation: {
        id: organisation.id,
        title: organisation.title,
        is_deleted: organisation.is_deleted,
      },
      program: programfromDB,
      status: ORDER_INITIATED,
      order_date: new Date(),
      updated_by: '',
      updatedByName: '',
      lastUpdatedDate: '',
      order: program,
    };
  }

  /* eslint-disable camelcase */
  static prepareNewBuyerOrganizationData(
    req,
    mergedProgram,
    portfolios,
    orderId,
    organisation
  ) {
    return {
      buyer_organisation: {
        id: organisation.id,
        title: organisation.title,
        is_deleted: organisation.is_deleted,
      },
      program: mergedProgram.map((program) =>
        getProgram(program, req.body.buyer.id, portfolios, orderId)
      ),
    };
  }

  static async updatePrograms(programs) {
    try {
      await Promise.all(
        programs.map(async (program) => {
          await ProgramDal.updateProgramPlaceOrderOperations(program);
        })
      );
      return true;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async revertPrograms(programsToRevert) {
    try {
      await Promise.all(
        programsToRevert.map(async (program) => {
          await ProgramDal.updateProgramPlaceOrderOperations(program);
        })
      );
      return true;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async mergeProgramsWithUnits(programs, requestedPrograms) {
    return requestedPrograms.reduce((acc, { id, units_purchased }) => {
      const matchingProgram = programs.find((program) => program.id === id);
      if (matchingProgram) {
        acc.push({
          ...matchingProgram,
          units_purchased,
        });
      }
      return acc;
    }, []);
  }

  static async prepareRevertProgramArray(dbPrograms, programs) {
    const returnPrograms = [];
    programs.forEach((program) => {
      const commonProgram = dbPrograms.find((pgm) => pgm.id === program.id);
      if (commonProgram) {
        returnPrograms.push({
          id: program.id,
          available_units:
            commonProgram.available_units + program.units_purchased,
          outcomeAchieved:
            commonProgram.outcomeAchieved - program.units_purchased,
          total_price: program.total_price,
        });
      }
    });
    return returnPrograms;
  }

  static async getAllTransactionsFiltersAdmin(req, res, next) {
    try {
      const result = await OrderService.getAllTransactionsFiltersAdmin();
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

  static async searchOrFilterOrListAllTransactions(req, res, next) {
    try {
      req.body.loggedUser = req.headers.loggedUser;
      const result = await OrderService.searchOrFilterOrListAllTransactions(
        req.body
      );
      result.data.forEach((item) => {
        item.order_id = `${item.order_id},${item.program_id}`;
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

  static async viewTransactionDetails(req, res, next) {
    try {
      const [id, programId] = req.query.id.split(',');
      const result = await OrderService.viewTransactionDetails({ id });
      const program = result.program.find((pgm) => pgm.id === programId);
      result.no_of_outcomes = program.units_purchased;
      result.total_value = program.total_price;
      result.ppo = program.ppo;
      result.seller = program.producer;
      result.program = program;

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

  static async prepareTaskDetails(params) {
    const { orderDetails, buyer, organisation } = params;
    const program = orderDetails.program.map((pgm) => pgm.id);
    return {
      id: orderDetails.id,
      assignee: '',
      created_by: {
        name: buyer?.name,
        email: buyer?.email,
      },
      program,
      updated_by: '',
      organisation,
      type: SETTLE_TRANSACTION,
      task_open_date: new Date(Date.now()),
      status: ORDER_INITIATED,
      last_updated_date: '',
      invoice_doc: '',
    };
  }

  static processTransactionData(result, queryId) {
    const processedData = result.reduce(
      (acc, item) => {
        if (item.program_id !== queryId) return acc;

        const { status, units_purchased, order_id, program_id, ppo, ...rest } =
          item;
        const no_of_outcomes = units_purchased;
        const totalPrice = units_purchased * ppo;
        const soldValue = totalPrice;

        acc.totalOutcomesValue += totalPrice;
        let statusType;
        switch (status) {
          case ORDER_INITIATED:
            statusType = 'initiated';
            break;
          case SETTLED:
            statusType = 'settled';
            break;
          default:
            statusType = 'cancelled';
        }

        acc[statusType].soldValue += soldValue;
        acc[statusType].data.push({
          order_id: `${item.order_id},${item.program_id}`,
          program_id,
          no_of_outcomes,
          status,
          total_price: totalPrice,
          ...rest,
        });
        return acc;
      },
      {
        totalOutcomesValue: 0,
        initiated: { soldValue: 0, data: [] },
        settled: { soldValue: 0, data: [] },
        cancelled: { soldValue: 0, data: [] },
      }
    );
    return processedData;
  }

  static async listProgramTransactions(req, res, next) {
    try {
      let result = await OrderService.listAllTransactionsContainer();
      const { id: queryId } = req.query;
      const processedData = OrderController.processTransactionData(
        result,
        queryId
      );
      result = {
        totalOutcomesValue: processedData.totalOutcomesValue,
        initiated: processedData.initiated,
        settled: processedData.settled,
        cancelled: processedData.cancelled,
      };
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

  static async listAllTxnPrograms(req, res, next) {
    try {
      const result = await OrderService.listAllTransactionsContainer();
      const programIds = Array.from(
        new Set(result.map((obj) => obj.program_id))
      );
      const programs = await ProgramController.getPrograms(programIds);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: programs,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async listAllTransactionsForCSV(req, res, next) {
    try {
      const result = await OrderService.listAllTransactionsForCSV();
      result.data.forEach((item) => {
        item.transaction_id ??= ' ';
        item.transaction_status ??= ' ';
        item.transaction_updated_date ??= ' ';
        item.impact_producer ??= ' ';
        item.outcome ??= ' ';
        item.program_name ??= ' ';
        item.program_id ??= ' ';
        item.no_of_outcomes ??= ' ';
        item.ppo ??= ' ';
        item.total_spend ??= ' ';
        item.order_date ??= ' ';
        item.settlement_date ??= ' ';
        item.archive_date ??= ' ';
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

  static async transferOutcomes(req, res, next) {
    try {
      const { id, name, email, role } = req.headers.loggedUser;
      const { isNormalOrder } = req.body;
      const loggedUser = { id, name, email, role };
      const userExists = await UserService.getByIndex('email', email);
      verifyUserExistsInSystem(userExists);
      verifyUserTerms(userExists);
      const { programOrgId, unassigned } = await validatePrograms({
        program: req.body.program,
      });
      const url = req.get('origin') || req.get('host');

      if (isNormalOrder) {
        const fromOrg = await validateNormalOrder({
          requestBody: req.body,
          programOrgId,
        });
        if (unassigned.length > 0) {
          await Promise.all(
            unassigned.map(async (idd) => {
              await ProgramService.assignOutcomeToSeller({
                outcomeId: idd,
                sellerOrg: fromOrg,
              });
            })
          );
        }
        await OrderController.transferNormalOrder({
          requestBody: req.body,
          loggedUser,
          url,
        });
      } else {
        await validateReverseOrder({
          requestBody: req.body,
          programOrgId,
        });
        await OrderController.transferReverseOrder({
          requestBody: req.body,
          loggedUser,
          url,
        });
      }

      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async transferNormalOrder({ requestBody, loggedUser, url }) {
    const programIds = requestBody.program.map(({ id }) => id);
    const programs = await ProgramController.getPrograms(programIds);
    const programsToUpdate = programs.filter((program) =>
      programIds.includes(program.id)
    );
    const organisation = await OrganisationService.getByIndex(
      'id',
      requestBody.toOrg
    );
    // update program container
    const pgms = requestBody.program.map(({ id, units_purchased }) => {
      const data = programsToUpdate.find((obj) => obj.id === id);
      if (data && units_purchased > data.available_units) {
        throw new CustomError(ERROR_CODES.INSUFFICIENT_BALANCE);
      }
      return {
        id,
        available_units: data.available_units - units_purchased,
        outcomeAchieved: data.outcomeAchieved + units_purchased,
      };
    });
    await OrderController.updatePrograms(pgms);

    // update portfolio programs
    const existingProgramsInPortfolio =
      await PortfolioController.findExistingProgramsInPortfolio(
        organisation.title,
        programIds
      );
    let newProgramIds;
    if (existingProgramsInPortfolio.length === 0) {
      newProgramIds = programIds;
    } else {
      newProgramIds = programIds.filter(
        (id) => !existingProgramsInPortfolio.includes(id)
      );
    }
    const portfolio = await PortfolioController.addPrograms(
      organisation.id,
      organisation.title,
      newProgramIds
    );
    // update bop container
    await OrderController.addBOPOutcomeTransfer(
      {
        organisation: { id: organisation.id },
        buyer: { id: loggedUser.id },
        program: requestBody.program,
      },
      programs,
      portfolio,
      null
    );

    const mergedPrograms = await OrderController.mergeProgramsWithUnits(
      programsToUpdate,
      requestBody.program
    );
    await OrderController.sendOutcomesTransferInNotificationToBuyer(
      mergedPrograms,
      requestBody
    );
    await OrderController.sendTransferOutcomesInAccountEmailToBuyer(
      requestBody,
      url
    );

    OrderController.handleProducerTransferOutEmail(mergedPrograms, url);

    return true;
  }

  static async sendOutcomesTransferInNotificationToBuyer(
    mergedPrograms,
    requestBody
  ) {
    const users = await UserService.retrieveOrganizationUsers(
      requestBody.toOrg
    );
    if (users.length > 0) {
      const prepareNotificationData = mergedPrograms.map((program) => ({
        noOfOutcomes: program.units_purchased,
        title: program.title,
        outcomeProducer: program.producer.name,
        outcome: program.primary_outcome_info.program_primary_outcome_name,
      }));
      users.forEach(async (user) => {
        NotificationUtils.outcomesTransferredInAccount(
          user.id,
          prepareNotificationData,
          ''
        );
      });
    }
  }

  static async sendOutcomesTransferOutNotificationToBuyer(
    mergedPrograms,
    requestBody
  ) {
    const users = await UserService.retrieveOrganizationUsers(
      requestBody.fromOrg
    );
    if (users.length > 0) {
      const prepareNotificationData = mergedPrograms.map((program) => ({
        noOfOutcomes: program.units_purchased,
        title: program.title,
        outcome: program.primary_outcome_info.program_primary_outcome_name,
      }));
      users.forEach(async (user) => {
        NotificationUtils.outcomesTransferredOutOfAccount(
          user.id,
          prepareNotificationData,
          ''
        );
      });
    }
  }

  static async sendTransferOutcomesInAccountEmailToBuyer(requestBody, url) {
    const organisationUsers = await UserService.retrieveOrganizationUsers(
      requestBody.toOrg
    );
    if (organisationUsers.length > 0) {
      InvitationUtils.outcomesTransferredInAccountEmails(
        InvitationUtils.compileOrganisationInvitees(organisationUsers),
        url,
        requestBody.program
      );
    }
  }

  static async sendTransferOutcomesOutAccountEmailToBuyer(requestBody, url) {
    const organisationUsers = await UserService.retrieveOrganizationUsers(
      requestBody.fromOrg
    );
    if (organisationUsers.length > 0) {
      InvitationUtils.outcomesTransferredOutOfAccountEmails(
        InvitationUtils.compileOrganisationInvitees(organisationUsers),
        url,
        requestBody.program
      );
    }
  }

  static handleProducerTransferOutEmail(mergedPrograms, url) {
    mergedPrograms.forEach((program) => {
      if (program.producer?.email) {
        ProducerEmailUtils.sendProducerOutcomesTransferredOutEmail(
          program.producer?.email,
          url,
          program.units_purchased,
          program.id
        );
      }
    });
  }

  static async transferReverseOrder({ requestBody, loggedUser, url }) {
    const programIds = requestBody.program.map(({ id }) => id);
    const programs = await ProgramController.getPrograms(programIds);

    const programsToUpdate = programs.filter((program) =>
      programIds.includes(program.id)
    );

    const organisation = await OrganisationService.getByIndex(
      'id',
      requestBody.fromOrg
    );

    // revert program container...
    const pgms = requestBody.program.map(({ id, units_purchased }) => {
      const data = programsToUpdate.find((obj) => obj.id === id);
      if (data && units_purchased > data.available_units) {
        throw new CustomError(ERROR_CODES.INSUFFICIENT_BALANCE);
      }
      return {
        id,
        available_units: data.available_units + units_purchased,
        outcomeAchieved: data.outcomeAchieved - units_purchased,
      };
    });

    const defaultPortfolio = await PortfolioService.getDefaultPorfolioByOrgId(
      organisation.id
    );
    if (!defaultPortfolio) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }

    /* revert the BOP and default portfolio */
    const body = {
      organisation: {
        id: organisation.id,
      },
      program: requestBody.program,
      buyer: {
        id: loggedUser.id,
      },
    };
    await OrderController.revertBuyerOrgProgramsTransferOutcomes(
      { body },
      defaultPortfolio,
      null
    );

    await OrderController.updatePrograms(pgms);
    const mergedPrograms = await OrderController.mergeProgramsWithUnits(
      programsToUpdate,
      requestBody.program
    );
    await OrderController.sendOutcomesTransferOutNotificationToBuyer(
      mergedPrograms,
      requestBody
    );
    await OrderController.sendTransferOutcomesOutAccountEmailToBuyer(
      requestBody,
      url
    );
    OrderController.handleProducerOutcomesTransferInEmail(mergedPrograms, url);
    return true;
  }

  static handleProducerOutcomesTransferInEmail(mergedPrograms, url) {
    mergedPrograms.forEach((program) => {
      if (program.producer?.email) {
        ProducerEmailUtils.sendProducerOutcomesTransferredInAccountEmail(
          program.producer?.email,
          url,
          program.units_purchased,
          program.id
        );
      }
    });
  }

  static async revertBuyerOrgProgramsTransferOutcomes(
    req,
    defaultPortfolio,
    orderId
  ) {
    const buyerOrganisationId = req.body.organisation.id;
    const buyerPrograms =
      await BuyerOrganisationProgram.getBuyerPrograms(buyerOrganisationId);
    const bopData = buyerPrograms[0];
    if (!bopData) {
      throw new CustomError(ERROR_CODES.PROGRAMS_NOT_PURCHASED);
    }
    const response =
      await BuyerOrganisationProgram.revertBOPDataTransferOutcomes(
        req.body,
        bopData,
        defaultPortfolio,
        orderId
      );
    if (response.revertedBopData.program.length === 0) {
      /* if the there was only one settled order for an organisation and it got cancelled, it means the program array is now empty. so, we will delete the whole BOP object from db */
      /* and we will also delete all programs from default portfolio */
      await BuyerOrganisationProgram.deleteBuyerOrgProgram(
        response.revertedBopData.id
      );
      defaultPortfolio.program = [];
      await PortfolioService.updateDefaultPortfolioPrograms(defaultPortfolio);
    } else {
      /* normal case, the reverted programs will be saved in database */
      await BuyerOrganisationProgram.replaceBuyerOrgDoc(
        response.revertedBopData
      );
      if (response.modifyDefault) {
        /* we will update the default portfolio programs if the flag is true */
        await PortfolioService.updateDefaultPortfolioPrograms(defaultPortfolio);
      }
    }
    return null;
  }

  static async addBOPOutcomeTransfer(body, programfromDB, portfolio, orderId) {
    const buyerOrganisationId = body.organisation.id;
    const buyerPrograms =
      await BuyerOrganisationProgramService.getBuyerPrograms(
        buyerOrganisationId
      );
    if (!buyerPrograms?.length) {
      const organisation = await OrganisationService.getByIndex(
        'id',
        buyerOrganisationId
      );
      await OrderController.createNewBOPOutcomeTransfer(
        body,
        programfromDB,
        portfolio,
        orderId,
        organisation
      );
    } else {
      const updatedPrograms = await OrderController.mergeProgramsWithUnits(
        programfromDB,
        body.program
      );
      const updatedOrgData =
        await BuyerOrganisationProgram.findAndUpdateProgramsOutcomeTransfer(
          body,
          updatedPrograms,
          buyerPrograms[0],
          portfolio,
          orderId
        );
      await BuyerOrganisationProgram.replaceBuyerOrgDocOutcomeTransfer(
        updatedOrgData
      );
    }
  }

  static async createNewBOPOutcomeTransfer(
    body,
    programfromDB,
    portfolio,
    orderId,
    organisation
  ) {
    const mergedProgram = await OrderController.mergeProgramsWithUnits(
      programfromDB,
      body.program
    );
    const buyerOrgData = OrderController.prepareNewBODataOutcomeTransfer(
      body,
      mergedProgram,
      portfolio,
      orderId,
      organisation
    );
    await BuyerOrganisationProgram.addBuyerProgram(buyerOrgData);
  }

  static prepareNewBODataOutcomeTransfer(
    body,
    mergedProgram,
    portfolios,
    orderId,
    organisation
  ) {
    return {
      buyer_organisation: {
        id: organisation.id,
        title: organisation.title,
        is_deleted: organisation.is_deleted,
      },
      program: mergedProgram.map((program) =>
        getProgram(program, body.buyer.id, portfolios, orderId)
      ),
    };
  }

  static async searchOrFilterOrListSellerTransactions(req, res, next) {
    try {
      const result =
        await OrderService.searchOrFilterOrListAllSellerTransactions(
          req.headers.loggedUser.organisation.id,
          req.body.key,
          req.body.filters,
          req.body.continuationToken,
          req.body.pageSize
        );
      result.data.forEach((item) => {
        item.order_id = `${item.order_id},${item.program_id}`;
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

  static async getFiltersForSellerTransactions(req, res, next) {
    try {
      const result = await OrderService.getSellerTransactionFilters(
        req.headers.loggedUser.organisation.id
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

  static async sellerDashboardData(req, res, next) {
    try {
      const result = await OrderService.sellerDashBoardData(
        req.headers.loggedUser.organisation.id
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

  static async viewSellerTransactionDetails(req, res, next) {
    try {
      const [id, programId] = req.query.id.split(',');
      const result = await OrderService.viewSellerTransactionDetails({
        id,
        orgId: req.headers.loggedUser.organisation.id,
        programId,
      });
      result.order_value = result.ppo * result.units_purchased;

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

  static async listSellerProgramTransactions(req, res, next) {
    try {
      const outcome = await ProgramService.getByIndex('id', req.query.id);
      if (outcome.organisation.id !== req.headers.loggedUser.organisation.id) {
        throw new CustomError(ERROR_CODES.OUTCOME_NOT_BELONG_TO_USER);
      }
      let result = await OrderService.listAllTransactionsContainer();
      const { id: queryId } = req.query;
      const processedData = OrderController.processTransactionData(
        result,
        queryId
      );
      result = {
        totalOutcomesValue: processedData.totalOutcomesValue,
        initiated: processedData.initiated,
        settled: processedData.settled,
        cancelled: processedData.cancelled,
      };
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

  static async getTransactionForCSV(req, res, next) {
    try {
      const result = await OrderService.getTransactionForCSV(req.query.id);
      result.forEach((item) => {
        item.transaction_id ??= ' ';
        item.transaction_status ??= ' ';
        item.transaction_updated_date ??= ' ';
        item.impact_producer ??= ' ';
        item.outcome ??= ' ';
        item.program_name ??= ' ';
        item.program_id ??= ' ';
        item.no_of_outcomes ??= ' ';
        item.ppo ??= ' ';
        item.total_spend ??= ' ';
        item.order_date ??= ' ';
        item.settlement_date ??= ' ';
        item.archive_date ??= ' ';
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
}

module.exports = OrderController;
