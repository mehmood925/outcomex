const TaskDal = require('../dal/task');
const OrganisationDal = require('../dal/organisation');
const UserDal = require('../dal/user');
const ERROR_CODES = require('../constant/errorMessages');
const CustomError = require('../utils/error');
const UserService = require('./user');
const OrderService = require('./order');
const OrganisationService = require('./organisation');
const {
  APPROVE_ORGANISATION,
  OX_ADMIN_TYPE,
  SETTLE_TRANSACTION,
} = require('../constant/constants');

class TaskService {
  static async listAllTasksByOrganisationId(organisationId) {
    const tasks = await TaskDal.getByOrganisationId(organisationId);
    return tasks;
  }

  static async getFilterForAllTasks() {
    const tasks = await TaskDal.getFilterForAllTasks();
    const { taskType, status, assignedAdmin } =
      TaskService.mapDistinctTaskFilterData(tasks);
    return {
      taskType: [...taskType],
      status: [...status],
      assignedAdmin: [...assignedAdmin],
    };
  }

  static mapDistinctTaskFilterData(tasks) {
    const taskType = new Set();
    const status = new Set();
    const assignedAdmin = new Set();
    tasks?.forEach((task) => {
      if (task?.type && task?.type !== null) {
        taskType.add(task.type);
      }
      if (task?.status && task?.status !== null) {
        status.add(task.status);
      }
      if (task?.admins && task?.admins !== null) {
        assignedAdmin.add(task.admins);
      }
    });

    return { taskType, status, assignedAdmin };
  }

  static async searchOrFilterOrListAllTasks(params) {
    const tasks = await TaskDal.searchOrFilterOrListAllTasks(params);
    return tasks;
  }

  static async viewTaskDetail(params) {
    const task = await TaskDal.getByIndex('id', params.id);
    let org = {};
    let users = [];
    if (!task) {
      throw new CustomError(ERROR_CODES.TASK_NOT_FOUND);
    }
    if (task.type === APPROVE_ORGANISATION) {
      org = await OrganisationDal.getByIndex('title', task.organisation.title);
      if (org.length === 0) throw new CustomError(ERROR_CODES.NOT_FOUND);
      [org] = org;
      users = await UserDal.retrieveOrganizationUsers(org.id);
      return {
        id: task?.id,
        assignee: task?.assignee,
        status: task?.status,
        type: task?.type,
        organisation: {
          id: org.id ? org.id : '',
          is_deleted: org.is_deleted ? org.is_deleted : false,
          entityType: org.entityType ? org.entityType : '',
          title: org.title ? org.title : '',
          account_request_date: org.account_request_date
            ? org.account_request_date
            : '',
          account_approval_date: org.account_approval_date
            ? org.account_approval_date
            : '',
          location: org.location ? org.location : [],
          latest_status_date: org.latest_status_date
            ? org.latest_status_date
            : '',
          latest_status_updated_by: org.latest_status_updated_by
            ? org.latest_status_updated_by
            : {},
          channel_partner: org.channel_partner ? org.channel_partner : {},
          diligence_expiration_date: org.diligence_expiration_date
            ? org.diligence_expiration_date
            : '',
          industry: org.industry ? org.industry : '',
          impact_area_info: org.impact_area_info ? org.impact_area_info : [],
        },
        associatedUsers: users,
      };
    }
    const taskDetails = await OrderService.viewTransactionDetails({
      id: params.id,
    });
    if (task.type === SETTLE_TRANSACTION) {
      let noOfOutcomes = 0;
      let totalPpo = 0;
      taskDetails.program.forEach((pgm) => {
        noOfOutcomes += pgm.units_purchased;
        totalPpo += pgm.ppo;
      });
      taskDetails.no_of_outcomes = noOfOutcomes;
      taskDetails.total_value = noOfOutcomes * totalPpo;
      taskDetails.ppo = totalPpo;
    }
    return taskDetails;
  }

  static async assignTask(params) {
    const task = await TaskDal.getByIndex('id', params.taskId);
    if (!task) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }
    let assigneeData = await UserService.getByIndex('id', params.assignee);
    if (assigneeData.length === 0) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }
    [assigneeData] = assigneeData;
    task.assignee = {
      id: assigneeData.id,
      name: assigneeData.name,
      email: assigneeData.email,
    };
    task.updated_by = params.updatedBy;
    task.last_updated_date = new Date(Date.now());
    if (task.type === APPROVE_ORGANISATION) {
      await OrganisationService.updateOrganisationAssignee({
        id: task.organisation.id,
        value: task.assignee,
      });
    }
    const result = await TaskDal.update(params.taskId, task);
    return result;
  }

  static async createTask(params) {
    const task = await TaskDal.create(params);
    return task;
  }

  static async getByIndex(key, value) {
    const task = await TaskDal.getByIndex(key, value);
    if (!task) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }
    return task;
  }

  static async updateOrganisationStatus(params) {
    const result = await OrganisationService.updateOrganisationStatus(params);
    return result;
  }

  static async updateTaskStatus(params) {
    const result = await TaskDal.updateStatus(params);
    return result;
  }

  static async getTaskByOrgTitle(params) {
    const result = await TaskDal.getTaskByOrgTitle(params);
    return result;
  }

  static async softDeleteOrganisation(taskId) {
    try {
      await TaskDal.updateByPatch(taskId, 'organisation/is_deleted', true);
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async verifyAssigneeRole(params) {
    const user = await UserService.findUser(params);
    if (user.role !== OX_ADMIN_TYPE)
      throw new CustomError(ERROR_CODES.ONLY_ASSIGNABLE_TO_ADMIN);
    return user;
  }
}

module.exports = TaskService;
