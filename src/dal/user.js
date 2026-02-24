const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const { initializeDatabase } = require('../common/cosmos');
const containers = require('../constant/containers');
const UserQueries = require('../queries/user');

class UserDal {
  static async getUserContainer() {
    const db = await initializeDatabase();
    const userContainer = db.container(containers.USER);
    return userContainer;
  }

  static async create(document) {
    try {
      const userContainer = await UserDal.getUserContainer();
      const { resource: createdDocument } =
        await userContainer.items.create(document);
      return createdDocument;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async update(documentId, updatedDocument) {
    try {
      const userContainer = await UserDal.getUserContainer();
      const { resource: replacedDocument } = await userContainer
        .item(documentId)
        .replace(updatedDocument);
      return replacedDocument;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async delete(documentId) {
    const userContainer = await UserDal.getUserContainer();
    await userContainer.item(documentId, documentId).delete();
  }

  static async getInvitedUserByIndex(parameter, value) {
    try {
      const userContainer = await UserDal.getUserContainer();
      const querySpec = {
        query: `SELECT * FROM c WHERE c.${parameter} = @key AND IS_DEFINED(c.invited_by.id) AND c.is_deleted = false AND c.organisation.is_deleted = false`,
        parameters: [{ name: '@key', value }],
      };
      const { resources } = await userContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByIndex(parameter, value) {
    try {
      const userContainer = await UserDal.getUserContainer();
      const querySpec = {
        query: `SELECT * FROM c WHERE c.${parameter} = @key AND c.is_deleted = false AND c.organisation.is_deleted = false`,
        parameters: [{ name: '@key', value }],
      };
      const { resources } = await userContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async retrieveOrganizationUsersPaginated(
    organisationId,
    pageSize,
    token,
    userId
  ) {
    const userContainer = await UserDal.getUserContainer();
    const query = `SELECT c.id, c.name, c.email, c.last_active, c.status , c.type, c.is_deleted, c.invited_by FROM c 
    WHERE c.is_deleted = false AND c.organisation.id = @organisationId AND c.organisation.is_deleted = false AND c.id != @loggedInUserId`;
    const querySpec = {
      query,
      parameters: [
        {
          name: '@organisationId',
          value: organisationId,
        },
        {
          name: '@loggedInUserId',
          value: userId,
        },
      ],
    };
    const continuationToken = token || undefined;
    const result = await userContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
    return { users: result.resources, nextPageToken: result.continuationToken };
  }

  static async retrieveOrganizationUsers(organisationId) {
    const userContainer = await UserDal.getUserContainer();
    const query = `SELECT c.id, c.name, c.email, c.last_active, c.status , c.type, c.is_deleted, c.invited_by, c.organisation FROM c 
    WHERE c.is_deleted = false AND c.organisation.id = @organisationId AND c.organisation.is_deleted = false`;
    const querySpec = {
      query,
      parameters: [
        {
          name: '@organisationId',
          value: organisationId,
        },
      ],
    };
    const { resources } = await userContainer.items.query(querySpec).fetchAll();
    return resources;
  }

  static async updateByPatchMultiple(documentId, updateOperations) {
    const userContainer = await UserDal.getUserContainer();
    const { resource: updatedDoc } = await userContainer
      .item(documentId, documentId)
      .patch(updateOperations);
    return updatedDoc;
  }

  static async updateByPatch(documentId, updatedDocument, keyToUpdate) {
    const userContainer = await UserDal.getUserContainer();
    const updateOperations = [
      {
        op: 'set',
        path: `/${keyToUpdate}`,
        value: updatedDocument,
      },
    ];
    const { resource: updatedDoc } = await userContainer
      .item(documentId, documentId)
      .patch(updateOperations);
    return updatedDoc;
  }

  static async getAllUsersFiltersForAdmin() {
    const querySpec = {
      query: `SELECT c.organisation.title as organisation, c.channel_partner.name as channel, c.status FROM c WHERE c.is_deleted = false AND c.organisation.is_deleted = false`,
    };

    const userContainer = await UserDal.getUserContainer();
    const result = await userContainer.items.query(querySpec).fetchNext();
    return result?.resources;
  }

  static async getAllUsersofAllOrganisations(
    searchKey,
    pageSize,
    token,
    filters
  ) {
    let query = `SELECT c.id, c.role, c.name ,c.email, c.organisation, c.channel_partner, c.status FROM c WHERE `;
    const parameters = [];

    query += UserDal.updateWhereClause();

    query = UserDal.updateQueryForFilterOfAllUsers(filters, parameters, query);

    query = UserDal.updateSearchQueryForSearchKeyOfAllUsers(
      searchKey,
      parameters,
      query
    );

    const querySpec = {
      query,
      parameters,
    };

    const userContainer = await UserDal.getUserContainer();
    const continuationToken = token || undefined;
    const result = await userContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
    return {
      users: result?.resources,
      nextPageToken: result.continuationToken,
    };
  }

  static updatePageSizeAndPageNumber() {
    return ` OFFSET @skip LIMIT @pageSize`;
  }

  static updateSearchQueryForSearchKeyOfAllUsers(
    searchKey,
    parameters,
    searchQueryString
  ) {
    if (searchKey) {
      parameters.push({
        name: '@wildcard',
        value: searchKey,
      });
      const searchClauses = [];
      searchClauses.push(`(CONTAINS(c.name, @wildcard, true)
      OR CONTAINS(c.email, @wildcard, true)
      OR CONTAINS(c.organisation.title, @wildcard, true))`);
      searchQueryString += ` AND ${searchClauses}`;
    }
    return searchQueryString;
  }

  static updateQueryForFilterOfAllUsers(
    filters,
    parameters,
    searchQueryString
  ) {
    if (
      filters &&
      (filters?.status || filters?.organisation || filters?.channelPartner)
    ) {
      if (filters?.status) {
        parameters.push({
          name: '@status',
          value: filters?.status,
        });
        searchQueryString += ` AND c.status = @status`;
      }

      if (filters?.organisation) {
        parameters.push({
          name: '@organisation',
          value: filters?.organisation,
        });
        searchQueryString += ` AND c.organisation.title = @organisation`;
      }

      if (filters?.channelPartner) {
        parameters.push({
          name: '@channelPartner',
          value: filters?.channelPartner,
        });

        searchQueryString += ` AND c.channel_partner.name = @channelPartner`;
      }
    }
    return searchQueryString;
  }

  static updateWhereClause() {
    return `c.is_deleted = false AND c.organisation.is_deleted = false AND c.role != 'oxAdmin'`;
  }

  static async getAllUsersofAllOrganisationsByType(type, pageSize, token) {
    const userContainer = await UserDal.getUserContainer();
    const query = `SELECT c.name ,c.email, c.organisation,c.channel_partner,c.status FROM c WHERE c.type = @type AND c.is_deleted = false AND c.organisation.is_deleted = false`;
    const querySpec = {
      query,
      parameters: [
        {
          name: '@type',
          value: type,
        },
      ],
    };
    const continuationToken = token || undefined;
    const result = await userContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
    return { users: result.resources, nextPageToken: result.continuationToken };
  }

  static async deleteByDocumentId(documentId) {
    try {
      const userContainer = await UserDal.getUserContainer();
      await userContainer.item(documentId, documentId).delete();
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async listAllAdmins() {
    const adminUserContainer = await UserDal.getUserContainer();
    const querySpec = {
      query: `SELECT c.id, c.name, c.invited_by FROM c WHERE c.type = @type AND c.is_deleted = false`,
      parameters: [
        {
          name: '@type',
          value: 'oxAdmin',
        },
      ],
    };
    const { resources } = await adminUserContainer.items
      .query(querySpec)
      .fetchAll();
    return resources;
  }

  static async createInvitedUsers(documents) {
    try {
      const userContainer = await UserDal.getUserContainer();
      const batchSize = 100;
      const batches = [];
      for (let i = 0; i < documents?.length; i += batchSize) {
        batches.push(documents?.slice(i, i + batchSize));
      }

      await Promise.all(
        batches?.map(async (batch) => {
          const operations = batch?.map((document) => ({
            operationType: 'Create',
            resourceBody: document,
          }));
          await userContainer.items.bulk(operations, {
            continueOnError: true,
          });
        })
      );

      return true;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async validateInvitees(invitees) {
    try {
      const userContainer = await UserDal.getUserContainer();
      let query = UserQueries.validateInvitees();
      const inClause = invitees.map((invitee) => `'${invitee}'`).join(', ');
      query += `IN (${inClause})`;
      const { resources } = await userContainer.items.query(query).fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async listOrganisationAssociatedUsers(organisationId) {
    const userContainer = await UserDal.getUserContainer();
    const query = `SELECT c.name,c.id ,c.status, c.email, c.organisation FROM c WHERE c.organisation.id = @organisationId AND c.is_deleted = false AND c.organisation.is_deleted = false`;
    const querySpec = {
      query,
      parameters: [
        {
          name: '@organisationId',
          value: organisationId,
        },
      ],
    };
    const { resources } = await userContainer.items.query(querySpec).fetchAll();
    return resources;
  }

  static async listAdminsPaginated(pageSize, token, userId) {
    const userContainer = await UserDal.getUserContainer();
    const query = `SELECT c.id, c.name, c.invited_by, c.email, c.is_verified, c.is_deleted, c.role FROM c 
    WHERE c.is_deleted = false AND c.role = @role AND c.id != @loggedInUserId`;
    const querySpec = {
      query,
      parameters: [
        {
          name: '@loggedInUserId',
          value: userId,
        },
        {
          name: '@role',
          value: 'oxAdmin',
        },
      ],
    };
    const continuationToken = token || undefined;
    const result = await userContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
    return { users: result.resources, nextPageToken: result.continuationToken };
  }

  static async validateBuyerOrganisation(organisationId, userId) {
    try {
      const userContainer = await UserDal.getUserContainer();
      const query = UserQueries.validateBuyerOrganisation();
      const querySpec = {
        query,
        parameters: [
          {
            name: '@organisationId',
            value: organisationId,
          },
          {
            name: '@userId',
            value: userId,
          },
        ],
      };
      const { resources } = await userContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getUsersByStatus(organisationId) {
    const userContainer = await UserDal.getUserContainer();
    const query = UserQueries.getUsersByStatusQuery();
    const querySpec = {
      query,
      parameters: [
        {
          name: '@organisationId',
          value: organisationId,
        },
      ],
    };
    const { resources } = await userContainer.items.query(querySpec).fetchAll();
    return resources;
  }

  static async updateAllUsers(users) {
    try {
      const userContainer = await UserDal.getUserContainer();
      await userContainer.items.bulk(users, {
        continueOnError: true,
      });
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_UPDATING_BUYERS);
    }
  }

  static async getOxAdmins() {
    try {
      const userContainer = await UserDal.getUserContainer();
      const query = `SELECT c.name, c.id ,c.status, c.email FROM c WHERE c.is_deleted = false AND c.status = 'active' AND c.role = 'oxAdmin'`;

      const { resources } = await userContainer.items.query(query).fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_UPDATING_BUYERS);
    }
  }

  static async getSellerOrganisationUsers(organisationId) {
    try {
      const userContainer = await UserDal.getUserContainer();
      const query = `SELECT c.name, c.id ,c.status, c.email FROM c WHERE c.is_deleted = false AND c.status = 'active' AND c.organisation.id = @organisationId AND c.organisation.is_deleted = false`;
      const querySpec = {
        query,
        parameters: [
          {
            name: '@organisationId',
            value: organisationId,
          },
        ],
      };
      const { resources } = await userContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_UPDATING_BUYERS);
    }
  }
}
module.exports = UserDal;
