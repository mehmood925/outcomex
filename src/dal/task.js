const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const { initializeDatabase } = require('../common/cosmos');
const containers = require('../constant/containers');
const { APPROVE_ORGANISATION, INITIATED } = require('../constant/constants');

class TaskDal {
  static async getTaskContainer() {
    const db = await initializeDatabase();
    const taskContainer = db.container(containers.TASK);
    return taskContainer;
  }

  static async create(document) {
    const taskContainer = await TaskDal.getTaskContainer();
    const { resource: createdDocument } =
      await taskContainer.items.create(document);
    return createdDocument;
  }

  static async createOrganisationTask(params) {
    const document = {
      assignee: '',
      created_by: {
        name: params.user.name,
        email: params.user.email,
      },
      updated_by: '',
      organisation: {
        id: params.organisation.id,
        title: params.organisation.title,
        type: params.organisation.type,
        is_deleted: false,
      },
      type: APPROVE_ORGANISATION,
      task_open_date: new Date(Date.now()),
      status: INITIATED,
      last_updated_date: '',
      invoice_doc: '',
    };
    const createdDocument = await TaskDal.create(document);
    return createdDocument;
  }

  static async getById(documentId) {
    try {
      const taskContainer = await TaskDal.getTaskContainer();
      const { resource: document } = await taskContainer
        .item(documentId)
        .read();
      return document;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByIndex(parameter, value) {
    try {
      const taskContainer = await TaskDal.getTaskContainer();
      const querySpec = {
        query: `SELECT * FROM c WHERE c.${parameter} = @key AND c.organisation.is_deleted = false`,
        parameters: [{ name: '@key', value }],
      };
      const { resources } = await taskContainer.items
        .query(querySpec)
        .fetchAll();
      return resources[0] ? resources[0] : null;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByOrganisationId(organisationId) {
    try {
      const taskContainer = await TaskDal.getTaskContainer();
      const querySpec = {
        query: `SELECT * FROM c WHERE c.organisation.id = @organisationId AND c.organisation.is_deleted = false`,
        parameters: [{ name: '@organisationId', value: organisationId }],
      };
      const { resources } = await taskContainer.items
        .query(querySpec)
        .fetchAll();

      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getFilterForAllTasks() {
    try {
      const taskContainer = await TaskDal.getTaskContainer();
      const querySpec = {
        query: `SELECT c.type, c.status, c.assignee.name AS admins FROM c WHERE c.organisation.is_deleted = false`,
      };
      const result = await taskContainer.items.query(querySpec).fetchAll();
      return result?.resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_FETCHING_TASK_FILTERS);
    }
  }

  static async searchOrFilterOrListAllTasks(params) {
    try {
      const {
        pageSize,
        continuationToken: token,
        key: searchKey,
        filters,
      } = params;
      const taskContainer = await TaskDal.getTaskContainer();
      const parameters = [];
      let query = `SELECT c.id, c.type, c.organisation.id AS organisationId, c.organisation.title AS organisationName, c.organisation.type AS organisationType, c.status, c.last_updated_date, c.task_open_date, c.assignee, c.program FROM c WHERE c.organisation.is_deleted = false`;

      query = TaskDal.updateQueryForFilterOfAllTasks(
        filters,
        parameters,
        query
      );

      query = TaskDal.updateQueryForSearchOfAllTasks(
        searchKey,
        query,
        parameters
      );

      const querySpec = {
        query,
        parameters,
      };
      const continuationToken = token || undefined;
      const result = await taskContainer.items
        .query(querySpec, { maxItemCount: pageSize, continuationToken })
        .fetchNext();
      return {
        tasks: result.resources,
        nextPageToken: result.continuationToken,
      };
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static updateQueryForSearchOfAllTasks(searchKey, query, parameters) {
    if (searchKey) {
      query += ` AND (
          CONTAINS(c.type, @wildcard, true)
          OR CONTAINS(c.organisation.title, @wildcard, true)
          OR CONTAINS(c.organisation.type, @wildcard, true)
          OR CONTAINS(c.status, @wildcard, true)
          OR CONTAINS(c.assignee.name, @wildcard, true)
        )`;
      parameters.push({
        name: '@wildcard',
        value: searchKey,
      });
    }
    return query;
  }

  static updateQueryForFilterOfAllTasks(filters, parameters, query) {
    if (
      filters &&
      (filters?.taskType ||
        filters?.status ||
        filters?.assignedAdmin ||
        filters?.taskOpenDate)
    ) {
      if (filters?.taskType) {
        parameters.push({
          name: '@taskType',
          value: filters?.taskType,
        });
        query += ` AND c.type = @taskType`;
      }

      if (filters?.status) {
        parameters.push({
          name: '@status',
          value: filters?.status,
        });
        query += ` AND c.status = @status`;
      }

      if (filters?.assignedAdmin) {
        parameters.push({
          name: '@assignedAdmin',
          value: filters?.assignedAdmin,
        });
        query += ` AND c.assignee.name = @assignedAdmin`;
      }

      if (filters?.taskOpenDate) {
        parameters.push({
          name: '@taskOpenDate',
          value: filters?.taskOpenDate,
        });
        query += ` AND CONTAINS(c.task_open_date, @taskOpenDate, true)`;
      }
    }
    return query;
  }

  static async update(documentId, updatedDocument) {
    const taskContainer = await TaskDal.getTaskContainer();
    const { resource: replacedDocument } = await taskContainer
      .item(documentId)
      .replace(updatedDocument);
    return replacedDocument;
  }

  static async updateStatus(params) {
    const { task, status } = params;
    const updates = [
      {
        op: 'set',
        path: '/status',
        value: status,
      },
      {
        op: 'set',
        path: '/updated_by',
        value: params.loggedUser,
      },
      {
        op: 'set',
        path: '/last_updated_date',
        value: new Date(Date.now()),
      },
    ];
    const taskContainer = await TaskDal.getTaskContainer();
    const { resource: updatedDoc } = await taskContainer
      .item(task.id, task.id)
      .patch(updates);
    return updatedDoc;
  }

  static async getTaskByOrgTitle(orgTitle) {
    try {
      const taskContainer = await TaskDal.getTaskContainer();
      const querySpec = {
        query: `SELECT * FROM c WHERE c.organisation.title = @key AND c.organisation.is_deleted = false`,
        parameters: [{ name: '@key', value: orgTitle }],
      };
      const { resources } = await taskContainer.items
        .query(querySpec)
        .fetchAll();
      return resources[0] ? resources[0] : null;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async updateByPatch(documentId, keyToUpdate, value) {
    const taskContainer = await TaskDal.getTaskContainer();
    const updateOperations = [
      {
        op: 'set',
        path: `/${keyToUpdate}`,
        value,
      },
    ];
    const { resource: updatedDoc } = await taskContainer
      .item(documentId, documentId)
      .patch(updateOperations);
    return updatedDoc;
  }
}
module.exports = TaskDal;
