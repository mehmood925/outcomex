const containers = require('../constant/containers');
const { initializeDatabase } = require('../common/cosmos');
const {
  applyMonthAndWeekFiltersParametersByOrganisationId,
  applyAllFilterParametersByOrganisationId,
  applyFilterForBuyerProgramsIds,
} = require('../utils/queryPrepUtils');
const BuyerOrganisationProgramQueries = require('../queries/buyerOrganisationProgram');

class BuyerOrganisationProgram {
  static async getBuyerOrganisationProgramContainer() {
    const db = await initializeDatabase();
    const buyerOrganisationContainer = db.container(
      containers.BUYER_ORGANISATION_PROGRAM
    );
    return buyerOrganisationContainer;
  }

  static async getBuyerOrganisationProgramsByMonthFilter(filters) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();

    const queryString =
      BuyerOrganisationProgramQueries.getBuyerOrganisationProgramsByMonthQuery();

    const { query, parameters } =
      applyMonthAndWeekFiltersParametersByOrganisationId(queryString, filters);

    const querySpec = {
      query,
      parameters,
    };

    const result = await buyerOrganisationContainer.items
      .query(querySpec)
      .fetchAll();
    return result?.resources[0];
  }

  static async getBuyerOrganisationPrograms(filters) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();

    const queryString =
      BuyerOrganisationProgramQueries.getBuyerOrganisationProgramsQuery();

    const { query, parameters } = applyAllFilterParametersByOrganisationId(
      queryString,
      filters
    );

    const querySpec = {
      query,
      parameters,
    };

    const result = await buyerOrganisationContainer.items
      .query(querySpec)
      .fetchAll();

    return {
      items: result?.resources,
    };
  }

  static async updateBuyerOrgDoc(updatedDoc) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const { resource: replacedDocument } = await buyerOrganisationContainer
      .item(updatedDoc.id)
      .replace(updatedDoc);
    return replacedDocument;
  }

  static async create(document) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const { resource: createdDocument } =
      await buyerOrganisationContainer.items.create(document);
    return createdDocument;
  }

  static async getBuyerProgramsById(id) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const querySpec = {
      query:
        BuyerOrganisationProgramQueries.getBuyerOrganisationProgramByOrganisationIdQuery(),
      parameters: [{ name: '@organisationId', value: id }],
    };
    const result = await buyerOrganisationContainer.items
      .query(querySpec)
      .fetchAll();
    return result?.resources?.map((item) => item);
  }

  static async getBuyerPrograms(organisationId) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const querySpec = {
      query:
        BuyerOrganisationProgramQueries.getBuyerOrganisationProgramByOrganisationIdQuery(),
      parameters: [{ name: '@organisationId', value: organisationId }],
    };
    const result = await buyerOrganisationContainer.items
      .query(querySpec)
      .fetchAll();
    if (result.resources.length > 0) {
      return result.resources;
    }
    return [];
  }

  static async getBuyerProgramsByProgramIds(programIds, organisationId) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const queryString =
      BuyerOrganisationProgramQueries.getBuyerProgramsByProgramIdsQuery();
    const { query, parameters } = applyFilterForBuyerProgramsIds(
      queryString,
      organisationId,
      programIds
    );
    const querySpec = {
      query,
      parameters,
    };
    const { resources } = await buyerOrganisationContainer.items
      .query(querySpec)
      .fetchAll();
    return resources;
  }

  static async deleteBuyerOrgProgram(id) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    await buyerOrganisationContainer.item(id, id).delete();
    return true;
  }

  static async getAvailablePrograms(params) {
    const query = {
      query:
        BuyerOrganisationProgramQueries.getBuyerOrganisationProgramByOrganisationIdQuery(),
      parameters: [{ name: '@organisationId', value: params.id }],
    };
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const programs = await buyerOrganisationContainer.items
      .query(query)
      .fetchAll();
    return programs?.resources[0];
  }

  static async reportCsvData(params) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const querySpec = {
      query:
        BuyerOrganisationProgramQueries.getBuyerOrganisationProgramByOrganisationIdQuery(),
      parameters: [{ name: '@organisationId', value: params.id }],
    };
    const result = await buyerOrganisationContainer.items
      .query(querySpec)
      .fetchAll();
    return result?.resources?.map((item) => item);
  }

  static async getAnnualSpend() {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const querySpec = {
      query: BuyerOrganisationProgramQueries.getAnnualSpendQuery(),
    };
    const { resources } = await buyerOrganisationContainer.items
      .query(querySpec)
      .fetchAll();
    return resources;
  }

  static async addPortfolioToBuyerOrganisationPrograms(updatedDocument) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const { resource: replacedDocument } = await buyerOrganisationContainer
      .item(updatedDocument.id)
      .replace(updatedDocument);
    return replacedDocument;
  }

  static async updateByPatch(documentId, keyToUpdate, updatedValue) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const updateOperations = [
      {
        op: 'set',
        path: `/${keyToUpdate}`,
        value: updatedValue,
      },
    ];
    const { resource: updatedDoc } = await buyerOrganisationContainer
      .item(documentId, documentId)
      .patch(updateOperations);
    return updatedDoc;
  }

  static async getByIndex(parameter, value) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const querySpec = {
      query: `SELECT * FROM c WHERE c.${parameter} = @key`,
      parameters: [{ name: '@key', value }],
    };
    const { resources } = await buyerOrganisationContainer.items
      .query(querySpec)
      .fetchAll();
    return resources?.length > 0 ? resources[0] : null;
  }

  static async listBuyerPurchasedOutcomes({
    pageSize,
    continuationToken,
    buyerOrgId,
  }) {
    const buyerOrganisationContainer =
      await BuyerOrganisationProgram.getBuyerOrganisationProgramContainer();
    const querySpec = {
      query: `SELECT * FROM c WHERE c.buyer_organisation.id = @id AND c.buyer_organisation.is_deleted = false`,
      parameters: [{ name: '@id', value: buyerOrgId }],
    };
    continuationToken = continuationToken || undefined;
    const result = await buyerOrganisationContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
    return { items: result.resources, nextPageToken: result.continuationToken };
  }
}

module.exports = BuyerOrganisationProgram;
