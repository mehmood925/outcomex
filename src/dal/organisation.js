const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const { initializeDatabase } = require('../common/cosmos');
const containers = require('../constant/containers');
const { APPROVED } = require('../constant/constants');
const OrganisationQueries = require('../queries/organisation');

class OrganisationDal {
  static async getOrganisationContainer() {
    const db = await initializeDatabase();
    const organisationContainer = db.container(containers.ORGANISATION);
    return organisationContainer;
  }

  static async create(document) {
    try {
      const organisationContainer =
        await OrganisationDal.getOrganisationContainer();
      const { resource: createdDocument } =
        await organisationContainer.items.create(document);
      return createdDocument;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getById(documentId) {
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();
    const { resource: document } = await organisationContainer
      .item(documentId)
      .read();
    return document;
  }

  static async getDocById(documentId) {
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();
    const orgQuerySpec = {
      query: OrganisationQueries.getOrganisationByDocId(),
      parameters: [
        {
          name: '@id',
          value: documentId,
        },
      ],
    };
    const document = await organisationContainer.items
      .query(orgQuerySpec)
      .fetchAll();
    return document.resources[0];
  }

  static async getByIndex(parameter, value) {
    try {
      const organisationContainer =
        await OrganisationDal.getOrganisationContainer();
      const querySpec = {
        query: OrganisationQueries.getOrganisationByKeyQuery(parameter),
        parameters: [{ name: '@key', value }],
      };
      const { resources } = await organisationContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getVerifiedOrganisation(parameter, value) {
    try {
      const organisationContainer =
        await OrganisationDal.getOrganisationContainer();
      const querySpec = {
        query: OrganisationQueries.getVerifiedOrganisationQuery(parameter),
        parameters: [{ name: '@key', value }],
      };
      const { resources } = await organisationContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByName(parameter, value) {
    try {
      const organisationContainer =
        await OrganisationDal.getOrganisationContainer();
      const querySpec = {
        query: OrganisationQueries.getOrganisationByKeyLowerQuery(parameter),
        parameters: [{ name: '@key', value }],
      };
      const { resources } = await organisationContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async update(documentId, updatedDocument) {
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();
    const { resource: replacedDocument } = await organisationContainer
      .item(documentId)
      .replace(updatedDocument);
    return replacedDocument;
  }

  static async delete(documentId) {
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();
    await organisationContainer.item(documentId).delete();
  }

  static async updateByPatch(documentId, updatedDocument, keyToUpdate) {
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();
    const updateOperations = [
      {
        op: 'set',
        path: `/${keyToUpdate}`,
        value: updatedDocument,
      },
    ];
    const { resource: updatedDoc } = await organisationContainer
      .item(documentId, documentId)
      .patch(updateOperations);
    return updatedDoc;
  }

  static updateField(path, value, updatedOperations) {
    if (value) {
      updatedOperations.push({
        op: 'set',
        path,
        value,
      });
    }
  }

  static async updateOrganisationOperations(data, updatedOperations) {
    OrganisationDal.updateField('/location', data.location, updatedOperations);
    OrganisationDal.updateField(
      '/entity_type_data',
      data.entityTypeData,
      updatedOperations
    );
  }

  static async updateOrganisation(params) {
    const updatedOperations = [];
    OrganisationDal.updateOrganisationOperations(params, updatedOperations);
    await OrganisationDal.updateAllByPatch(
      params.organisationId,
      updatedOperations
    );
    return true;
  }

  static async updateAllByPatch(documentId, updateOperations) {
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();

    const { resource: updatedDoc } = await organisationContainer
      .item(documentId, documentId)
      .patch(updateOperations);

    return updatedDoc;
  }

  static async renewOrgDiligence(params) {
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();

    const updateOperations = OrganisationDal.prepareUpdateOps(params);
    const { resource: updatedDoc } = await organisationContainer
      .item(params.organisationId, params.organisationId)
      .patch(updateOperations);
    return updatedDoc;
  }

  static prepareUpdateOps() {
    const updateOperations = [];
    const updateDiligenceExpirationDate = new Date();
    updateDiligenceExpirationDate.setFullYear(
      updateDiligenceExpirationDate.getFullYear() + 1
    );

    OrganisationDal.updateField(
      '/diligence_expiration_date',
      updateDiligenceExpirationDate,
      updateOperations
    );

    OrganisationDal.updateField('/latest_status', APPROVED, updateOperations);

    return updateOperations;
  }

  static async getAllApprovedOrganisations() {
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();
    const querySpec = {
      query: OrganisationQueries.getAllApprovedOrganisationsQuery(),
    };
    const { resources } = await organisationContainer.items
      .query(querySpec)
      .fetchAll();
    return resources;
  }

  static async softDeleteOrganisation(organisationId) {
    try {
      const organisationContainer =
        await OrganisationDal.getOrganisationContainer();
      const updatedOperations = [];
      OrganisationDal.updateField('/is_deleted', true, updatedOperations);
      const { resource: updatedDoc } = await organisationContainer
        .item(organisationId, organisationId)
        .patch(updatedOperations);
      return updatedDoc;
    } catch (error) {
      throw new CustomError(ERROR_CODES.ORGANISATION_NOT_FOUND);
    }
  }

  static async getAllOrganisations(
    orgType,
    searchKey,
    filters,
    token,
    pageSize,
    tokenized
  ) {
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();

    const queryParameters = [{ name: '@OrgType', value: orgType }];
    let query = OrganisationQueries.getAllOrganisationsQuery();

    query = OrganisationDal.updateQueryForFilters(
      filters,
      queryParameters,
      query
    );
    query = OrganisationDal.updateQueryForSearchKey(
      searchKey,
      query,
      queryParameters
    );

    const querySpec = {
      query,
      parameters: queryParameters,
    };

    if (tokenized) {
      const continuationToken = token || undefined;
      const result = await organisationContainer.items
        .query(querySpec, { maxItemCount: pageSize, continuationToken })
        .fetchNext();
      return {
        items: result?.resources,
        continuationToken: result?.continuationToken,
      };
    }

    const { resources } = await organisationContainer.items
      .query(querySpec)
      .fetchAll();
    return resources;
  }

  static updateQueryForFilters(filters, parameters, baseQuery) {
    if (!filters) return baseQuery;

    const filterClauses = OrganisationDal.allApplicableFilters(
      filters,
      parameters
    );
    if (filterClauses.length > 0) {
      baseQuery += ` AND `;
      baseQuery += ` ${filterClauses.join(' AND ')}`;
    }
    return baseQuery;
  }

  static allApplicableFilters(filters, parameters) {
    const clauses = [];

    OrganisationDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'latestStatus',
      '@latestStatus',
      'c.latest_status = @latestStatus'
    );
    OrganisationDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'organisationName',
      '@organisationName',
      'c.title = @organisationName'
    );
    OrganisationDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'entityType',
      '@entityType',
      'c.entity_type_data.entity_type = @entityType'
    );
    OrganisationDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'entityValue',
      '@entityValue',
      'c.entity_type_data.entity_value = @entityValue'
    );
    OrganisationDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'channelPartner',
      '@channelPartner',
      'c.channel_partner.name = @channelPartner'
    );
    OrganisationDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'latestStatusAdmin',
      '@latestStatusAdmin',
      'c.latest_status_updated_by.name = @latestStatusAdmin'
    );
    OrganisationDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'approvedByAdmin',
      '@approvedByAdmin',
      'c.approved_by.name = @approvedByAdmin'
    );

    OrganisationDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'diligenceExpirationDate',
      '@diligenceExpirationDate',
      'CONTAINS(c.diligence_expiration_date, @diligenceExpirationDate, true)'
    );

    return clauses;
  }

  static addFilterClause(
    filters,
    parameters,
    clauses,
    filterProperty,
    paramName,
    clauseTemplate
  ) {
    if (filters?.[filterProperty]) {
      parameters.push({ name: paramName, value: filters[filterProperty] });
      clauses.push(clauseTemplate);
    }
  }

  static updateQueryForSearchKey(searchKey, query, parameters) {
    if (searchKey) {
      query = OrganisationDal.prepareSearchQueryPart(
        query,
        parameters,
        searchKey
      );
    }
    return query;
  }

  static prepareSearchQueryPart(query, parameters, searchKey) {
    query += OrganisationQueries.getAllOrganisationsQuerySearchPart();
    parameters.push({
      name: '@wildcard',
      value: searchKey,
    });
    return query;
  }

  static async updateOrganisationStatus(params) {
    const { status, organisationId } = params;
    const updates = OrganisationDal.handleOrganisationStatusUpdation(
      status,
      params
    );
    OrganisationDal.handleOrganisationApproval(params, updates);
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();
    const { resource: updatedDoc } = await organisationContainer
      .item(organisationId, organisationId)
      .patch(updates);
    return updatedDoc;
  }

  static handleOrganisationStatusUpdation(status, params) {
    return [
      {
        op: 'set',
        path: '/latest_status',
        value: status,
      },
      {
        op: 'set',
        path: '/latest_status_updated_by',
        value: params.loggedUser,
      },
      {
        op: 'set',
        path: '/latest_status_date',
        value: new Date(Date.now()),
      },
    ];
  }

  static handleOrganisationApproval(params, updates) {
    if (params.status === APPROVED) {
      updates.push({
        op: 'set',
        path: '/approved_by',
        value: params.loggedUser,
      });
      updates.push({
        op: 'set',
        path: '/account_approval_date',
        value: new Date(Date.now()),
      });
      const currentDate = new Date();
      const diligenceExpirationDate = new Date(currentDate);
      diligenceExpirationDate.setFullYear(currentDate.getFullYear() + 1);
      updates.push({
        op: 'set',
        path: '/diligence_expiration_date',
        value: diligenceExpirationDate,
      });
    }
  }

  static async getAllExpiredOrganisations() {
    try {
      const organisationContainer =
        await OrganisationDal.getOrganisationContainer();
      const querySpec = {
        query: OrganisationQueries.getAllExpiredOrganisationsQuery(),
      };
      const { resources } = await organisationContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_FETCHING_EXPIRED_ORGANISTIONS);
    }
  }

  static async updateAllExpiredOrganisations(preparedData) {
    try {
      const organisationContainer =
        await OrganisationDal.getOrganisationContainer();
      await organisationContainer.items.bulk(preparedData, {
        continueOnError: true,
      });
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_UPDATING_EXPIRATION_ORGANISTIONS);
    }
  }

  static async updateOrganisationAssignee(params) {
    const { id, value } = params;
    const updates = [
      {
        op: 'set',
        path: '/assigned_admin',
        value,
      },
    ];
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();
    const { resource: updatedDoc } = await organisationContainer
      .item(id, id)
      .patch(updates);
    return updatedDoc;
  }

  static async getAllDiligenceExpiredOrganisations() {
    try {
      const organisationContainer =
        await OrganisationDal.getOrganisationContainer();
      const querySpec = {
        query: OrganisationQueries.getAllDiligenceExpiredOrganisationsQuery(),
      };
      const { resources } = await organisationContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_FETCHING_EXPIRED_ORGANISTIONS);
    }
  }

  static async getAllOrganisationsExpiringInEightWeeks() {
    try {
      const organisationContainer =
        await OrganisationDal.getOrganisationContainer();
      const eightWeeksFromNow = new Date();
      eightWeeksFromNow.setDate(eightWeeksFromNow.getDate() + 8 * 7);
      const eightWeeksFromNowISO = eightWeeksFromNow.toISOString();
      const querySpec = {
        query: OrganisationQueries.getAllOrganisationsExpiringInEightWeeks(),
        parameters: [
          {
            name: '@eightWeeksDate',
            value: eightWeeksFromNowISO,
          },
          {
            name: '@notificationSent',
            value: false,
          },
        ],
      };
      const { resources } = await organisationContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_FETCHING_EXPIRED_ORGANISTIONS);
    }
  }

  static getUpdateOperations(params) {
    const fields = {
      '/title': params.title,
      '/website': params.website,
      '/footprint': params.footprint,
      '/entity_type_data/entity_type': params.entity_type,
    };

    return Object.keys(fields)
      .filter((path) => fields[path] !== undefined)
      .map((path) => ({ op: 'set', path, value: fields[path] }));
  }

  static async updateSellerOrganisation(id, params) {
    const updatedOperations = OrganisationDal.getUpdateOperations(params);
    if (updatedOperations.length > 0) {
      await OrganisationDal.updateAllByPatch(id, updatedOperations);
    }
    return true;
  }

  static async updateSellerOrganisationStatusAndHistory(params) {
    const { status, organisationId } = params;
    const updates = OrganisationDal.handleOrganisationStatusUpdation(
      status,
      params
    );
    updates.push({
      op: 'set',
      path: '/status_history',
      value: params.status_history,
    });
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();
    const { resource: updatedDoc } = await organisationContainer
      .item(organisationId, organisationId)
      .patch(updates);
    return updatedDoc;
  }

  static async viewProducerDetailsForSellerOutcomeManagement(params) {
    const { orgId } = params;
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();
    const querySpec = {
      query:
        OrganisationQueries.viewProducerDetailsForSellerOutcomeManagement(),
      parameters: [{ name: '@orgId', value: orgId }],
    };
    const { resources } = await organisationContainer.items
      .query(querySpec)
      .fetchAll();
    return resources;
  }

  static async updateById(id, updateOperations) {
    const organisationContainer =
      await OrganisationDal.getOrganisationContainer();
    const { resource: updatedDoc } = await organisationContainer
      .item(id, id)
      .patch(updateOperations);
    return updatedDoc;
  }
}
module.exports = OrganisationDal;
