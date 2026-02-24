const TaskService = require('../service/task');
const { responseHandler } = require('../utils/response');
const SUCCESS_CODES = require('../constant/successMessage');
const ERROR_CODES = require('../constant/errorMessages');
const CustomError = require('../utils/error');
const CONSTANTS = require('../constant/constants');
const OrganisationDal = require('../dal/organisation');
const OrderService = require('../service/order');
const PortfolioController = require('./portfolio');
const ProgramController = require('./program');
const OrderController = require('./order');
const PortfolioService = require('../service/portfolio');
const NotificationUtils = require('../utils/notificationUtils');
const InvitationUtils = require('../utils/invitationUtils');
const OrganisationUtils = require('../utils/organisationUtils');
const { handleBuyerStatus } = require('../utils/userUtils');
const OrganisationService = require('../service/organisation');
const ProducerEmailUtils = require('../utils/producerEmailUtils');
const OXAdminEmailUtils = require('../utils/oxAdminEmailUtils');

class TaskController {
  static async getFilterForAllTasks(req, res, next) {
    try {
      req.body.loggedUser = req.headers.loggedUser;
      const result = await TaskService.getFilterForAllTasks();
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

  static async searchOrFilterOrListAllTasks(req, res, next) {
    try {
      req.body.loggedUser = req.headers.loggedUser;
      const response = await TaskService.searchOrFilterOrListAllTasks(req.body);
      const tasks = response.tasks.flatMap((item) =>
        item?.program?.length > 0
          ? item.program.map((pgmId) => ({
              ...item,
              id: `${item.id},${pgmId}`,
            }))
          : [item]
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: {
          tasks,
          nextPageToken: response.nextPageToken,
        },
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async viewTaskDetail(req, res, next) {
    try {
      req.body.loggedUser = req.headers.loggedUser;
      const taskId = req.query.id.includes(',')
        ? req.query.id.split(',')[0]
        : req.query.id;
      const result = await TaskService.viewTaskDetail({ id: taskId });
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

  static async assignTask(req, res, next) {
    try {
      const assignee = await TaskService.verifyAssigneeRole({
        id: req.body.assignee,
      });
      const result = await TaskService.assignTask({
        taskId: req.body.taskId,
        assignee: req.body.assignee,
        updatedBy: {
          id: req.headers.loggedUser.id,
          name: req.headers.loggedUser.name,
          email: req.headers.loggedUser.email,
        },
      });
      const url = req.get('origin') || req.get('host');
      OXAdminEmailUtils.sendOxAdminTaskAssignmentEmail(
        assignee.email,
        url,
        req.headers.loggedUser.name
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

  static async updateTxn(req, res, next) {
    try {
      req.body.loggedUser = {
        id: req.headers.loggedUser.id,
        name: req.headers.loggedUser.name,
        email: req.headers.loggedUser.email,
      };
      const result = await TaskController.updateTaskLogic(req.body, req);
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

  static async updateTaskLogic(params, req) {
    const task = await TaskService.getByIndex('id', params.id);
    let result;
    if (task.type === CONSTANTS.APPROVE_ORGANISATION) {
      result = await TaskController.organisationManagement({
        task,
        status: params.status,
        loggedUser: params.loggedUser,
      });
      await OrganisationUtils.handleOrganisationStatus(
        req,
        task.organisation.id,
        task.organisation.type
      );
      return result;
    }
    result = await TaskController.transactionManagement(
      {
        task,
        status: params.status,
        loggedUser: params.loggedUser,
      },
      req
    );
    return result;
  }

  static async getOrg(params) {
    let organisation = await OrganisationDal.getByIndex(
      'title',
      params.task.organisation.title
    );
    if (organisation.length === 0) {
      throw new CustomError(ERROR_CODES.ORGANISATION_NOT_FOUND);
    }
    [organisation] = organisation;
    return organisation;
  }

  static async transactionManagement(params, req) {
    const { task, status } = params;
    if (status === CONSTANTS.ORDER_INITIATED) {
      throw new CustomError(ERROR_CODES.STATUS_NOT_ALLOWED);
    }
    if (task.status === CONSTANTS.CANCELLED) {
      throw new CustomError(ERROR_CODES.REJECTED_NOT_ALLOWED);
    }
    if (task.status === status) {
      throw new CustomError(ERROR_CODES.SAME_STATUS);
    }
    if (task.status === CONSTANTS.ORDER_INITIATED) {
      if (status === CONSTANTS.SETTLED || status === CONSTANTS.CANCELLED) {
        params.wasTxnSettled = false;
        const res = await TaskController.updateTransactionStatus(params, req);
        return res;
      }
      throw new CustomError(ERROR_CODES.STATUS_NOT_ALLOWED);
    }
    if (task.status === CONSTANTS.SETTLED) {
      if (status === CONSTANTS.CANCELLED) {
        params.wasTxnSettled = true;
        const res = await TaskController.updateTransactionStatus(params, req);
        return res;
      }
      throw new CustomError(ERROR_CODES.STATUS_NOT_ALLOWED);
    }
    throw new CustomError(ERROR_CODES.STATUS_NOT_ALLOWED);
  }

  static async organisationManagement(params) {
    const { task, status } = params;
    const organisation = await TaskController.getOrg(params);
    params.organisationId = organisation.id;
    if (task.status === status) {
      throw new CustomError(ERROR_CODES.SAME_STATUS);
    }
    if (task.status === CONSTANTS.INITIATED) {
      if (organisation.latest_status !== CONSTANTS.PENDING) {
        throw new CustomError(ERROR_CODES.CANNOT_UPDATE_INVITED);
      }
      if (
        status === CONSTANTS.INREVIEW ||
        status === CONSTANTS.APPROVED ||
        status === CONSTANTS.REJECTED
      ) {
        const res = await TaskController.updateOrganisationStatus(params);
        handleBuyerStatus(status, organisation.id);
        return res;
      }
      throw new CustomError(ERROR_CODES.STATUS_NOT_ALLOWED);
    }
    if (organisation.latest_status !== task.status) {
      throw new CustomError(ERROR_CODES.INVALID_STATUS_ORG);
    }
    if (task.status === CONSTANTS.INREVIEW) {
      if (status === CONSTANTS.APPROVED || status === CONSTANTS.REJECTED) {
        const res = await TaskController.updateOrganisationStatus(params);
        handleBuyerStatus(status, organisation.id);
        return res;
      }
      throw new CustomError(ERROR_CODES.STATUS_NOT_ALLOWED);
    }
    if (task.status === CONSTANTS.APPROVED) {
      if (status === CONSTANTS.REJECTED || status === CONSTANTS.INREVIEW) {
        const res = await TaskController.updateOrganisationStatus(params);
        handleBuyerStatus(status, organisation.id);
        return res;
      }
      throw new CustomError(ERROR_CODES.STATUS_NOT_ALLOWED);
    }
    if (task.status === CONSTANTS.REJECTED) {
      if (status === CONSTANTS.APPROVED) {
        const res = await TaskController.updateOrganisationStatus(params);
        handleBuyerStatus(status, organisation.id);
        return res;
      }
      if (status === CONSTANTS.INREVIEW) {
        const res = await TaskController.updateOrganisationStatus(params);
        return res;
      }
      throw new CustomError(ERROR_CODES.STATUS_NOT_ALLOWED);
    }
    return true;
  }

  static async updateOrganisationStatus(params) {
    TaskService.updateOrganisationStatus(params);
    const result = TaskService.updateTaskStatus(params);
    return result;
  }

  static prepareOrderNotification(programs) {
    return programs.map((program) => ({
      title: program.title,
      noOfOutcomes: program.units_purchased,
      outcome: program.primary_outcome_info.program_primary_outcome_name,
    }));
  }

  static prepareOrderEmail(programs) {
    return programs.map((program) => ({
      id: program.id,
      units_purchased: program.units_purchased,
    }));
  }

  static async sendOrderCancellationNotification(
    programsFromDb,
    program,
    buyerId,
    logo
  ) {
    const mergedPrograms = await OrderController.mergeProgramsWithUnits(
      programsFromDb,
      program
    );
    NotificationUtils.orderCancelled(
      buyerId,
      TaskController.prepareOrderNotification(mergedPrograms),
      logo
    );
  }

  static async updateTransactionStatus(params, req) {
    const order = await OrderService.getByIndex('id', params.task.id);
    if (!order) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }
    const orderBody = {
      buyer: order.user,
      organisation: order.user_organisation,
      program: order.order,
    };
    const sellerOrganisation = await OrganisationService.getByIndex(
      'id',
      order.program[0].organisation.id
    );
    const programIds = orderBody.program.map(({ id }) => id);
    const programsFromDb = await ProgramController.getPrograms(programIds);
    if (params.wasTxnSettled) {
      /* this is the scenario where txn was settled once. but now its been cancelled.
      so, we need to call the following functions.
      1) restore the available units in programs and deduct the outcomesachieved. DONE
      2) revert the programs in default portfolio
      3) revert the BOP. 
      4) update order and task status
      */

      /* restore the program units in program container */
      const programsToRevert = await OrderController.prepareRevertProgramArray(
        programsFromDb,
        orderBody.program
      );
      await OrderController.revertPrograms(programsToRevert);

      /* revert the programs in default portfolio */
      const defaultPortfolio = await PortfolioService.getDefaultPorfolioByOrgId(
        orderBody.organisation.id
      );
      if (!defaultPortfolio) {
        throw new CustomError(ERROR_CODES.NOT_FOUND);
      }
      /* revert the BOP */
      await OrderController.revertBuyerOrgPrograms(
        {
          body: orderBody,
        },
        defaultPortfolio,
        order.id
      );
      await TaskController.sendOrderCancellationNotification(
        programsFromDb,
        orderBody.program,
        order.user.id,
        sellerOrganisation.logo
      );
      InvitationUtils.buyerTransactionCancellationEmail(order.user.email, req);
      const mergedPrograms = await OrderController.mergeProgramsWithUnits(
        programsFromDb,
        orderBody.program
      );
      TaskController.sendTransactionCancelledEmailToProducer(
        mergedPrograms,
        req,
        order.order_date
      );
    } else if (params.status === CONSTANTS.CANCELLED) {
      /* this is the scenario where txn was was neither settled nor cancelled. it is in order-initiated state.
      if the request is to cancel the order, then we should call the following functions.
      1) restore the available units in programs and deduct the outcomesachieved.
      2) update order status
      
      if the request is to settle, then we should call following functions.
      1) add/update programs in default portfolio
      2) add programs in BOP
      3) update order and task status
      
      */
      /* restore the available units in programs and deduct the outcomesachieved. */
      await OrderController.revertPrograms(
        await OrderController.prepareRevertProgramArray(
          programsFromDb,
          orderBody.program
        )
      );
      await TaskController.sendOrderCancellationNotification(
        programsFromDb,
        orderBody.program,
        order.user.id,
        sellerOrganisation.logo
      );
      InvitationUtils.buyerTransactionCancellationEmail(order.user.email, req);
      const mergedPrograms = await OrderController.mergeProgramsWithUnits(
        programsFromDb,
        orderBody.program
      );
      TaskController.sendTransactionCancelledEmailToProducer(
        mergedPrograms,
        req,
        order.order_date
      );
    } else {
      /* add/update programs in default portfolio */
      const existingProgramsInPortfolio =
        await PortfolioController.findExistingProgramsInPortfolio(
          orderBody.organisation.title,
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
      const portfolios = await PortfolioController.addPrograms(
        orderBody.organisation.id,
        orderBody.organisation.title,
        newProgramIds
      );
      /* add programs in BOP */
      await OrderController.addBuyerOrgPrograms(
        {
          body: orderBody,
        },
        programsFromDb,
        portfolios,
        order.id
      );
      const programs = await OrderController.mergeProgramsWithUnits(
        programsFromDb,
        orderBody.program
      );
      NotificationUtils.orderCompleted(
        order.user.id,
        TaskController.prepareOrderNotification(programs),
        sellerOrganisation.logo
      );
      const programData = TaskController.prepareOrderEmail(programs);
      InvitationUtils.buyerTransactionSettledEmail(
        req,
        programData,
        order.user.email,
        orderBody.organisation.title
      );
      TaskController.sendTransactionSettledEmailToProducer(
        programs,
        req,
        order.id
      );
    }
    const result = await OrderService.updateOrderStatus(params);
    await TaskService.updateTaskStatus(params);
    return result;
  }

  static sendTransactionSettledEmailToProducer(programs, req, orderId) {
    programs.forEach((program) => {
      if (program.producer?.email) {
        ProducerEmailUtils.sendProducerTransactionSettledEmail(
          program.producer?.email,
          req,
          orderId
        );
      }
    });
  }

  static sendTransactionCancelledEmailToProducer(programs, req, orderDate) {
    programs.forEach((program) => {
      if (program.producer?.email) {
        ProducerEmailUtils.sendProducerTransactionCancelledEmail(
          program.producer?.email,
          req,
          orderDate
        );
        ProducerEmailUtils.sendProducerOutcomesRelistingEmail(
          program.producer?.email,
          req,
          program.units_purchased,
          program.id
        );
      }
    });
  }
}

module.exports = TaskController;
