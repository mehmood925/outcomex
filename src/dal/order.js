const { initializeDatabase } = require('../common/cosmos');
const { SETTLED } = require('../constant/constants');
const containers = require('../constant/containers');
const OrderQueries = require('../queries/order');
const ERROR_CODES = require('../constant/errorMessages');
const CustomError = require('../utils/error');

class OrderDal {
  static async getOrderContainer() {
    const db = await initializeDatabase();
    const orderContainer = db.container(containers.ORDER);
    return orderContainer;
  }

  static async create(document) {
    const orderContainer = await OrderDal.getOrderContainer();
    const { resource: createDocument } =
      await orderContainer.items.create(document);
    return createDocument;
  }

  static async filtersListOrderHistory(organisationId) {
    const orderContainer = await OrderDal.getOrderContainer();
    const querySpec = {
      query: OrderQueries.getlistOrderHistoryQueryFilters(),
      parameters: [
        {
          name: '@orgId',
          value: organisationId,
        },
      ],
    };
    const result = await orderContainer.items.query(querySpec).fetchAll();
    return result?.resources;
  }

  static async listOrderHistory(
    organisationId,
    pageSize,
    pageNumber,
    searchKey,
    filters
  ) {
    const orderContainer = await OrderDal.getOrderContainer();
    const parameters = [];
    let query = OrderQueries.getlistOrderHistoryQuery();
    query = OrderDal.updateQueryForFilters(filters, parameters, query);
    query = OrderDal.prepareSearchQueryPart(query, parameters, searchKey);
    query += OrderQueries.getlistOrderHistoryQueryOrderByPart();
    OrderDal.prepareOrderHistoryQueryParameters(
      parameters,
      organisationId,
      pageNumber,
      pageSize
    );

    const querySpec = {
      query,
      parameters,
    };
    const result = await orderContainer.items.query(querySpec).fetchAll();
    return result.resources;
  }

  static updateQueryForFilters(filters, parameters, baseQuery) {
    if (!filters) return baseQuery;

    const filterClauses = OrderDal.allApplicableFilters(filters, parameters);
    if (filterClauses.length > 0) {
      baseQuery += ` AND `;
      baseQuery += ` ${filterClauses.join(' AND ')}`;
    }
    return baseQuery;
  }

  static allApplicableFiltersAdmin(filters, parameters) {
    const clauses = [];

    OrderDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'sellerName',
      '@sellerName',
      'program.producer.name = @sellerName'
    );

    OrderDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'buyerName',
      '@buyerName',
      'c.user.name = @buyerName'
    );

    OrderDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'orderStatus',
      '@orderStatus',
      'c.status = @orderStatus'
    );

    return clauses;
  }

  static allApplicableFilters(filters, parameters) {
    const clauses = [];

    OrderDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'producerName',
      '@producerName',
      'program.producer.name = @producerName'
    );
    OrderDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'orderStatus',
      '@orderStatus',
      'c.status = @orderStatus'
    );
    OrderDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'orderDate',
      '@orderDate',
      'CONTAINS(c.order_date, @orderDate, true)'
    );
    OrderDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'settlementDate',
      '@settlementDate',
      'CONTAINS(c.settlement_date, @settlementDate, true)'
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

  static prepareOrderHistoryQueryParameters(
    parameters,
    organisationId,
    pageNumber,
    pageSize
  ) {
    parameters.push(
      {
        name: '@orgId',
        value: organisationId,
      },
      {
        name: '@skip',
        value: (pageNumber - 1) * pageSize,
      },
      {
        name: '@pageSize',
        value: pageSize,
      }
    );
  }

  static prepareSearchQueryPart(query, parameters, searchKey) {
    if (searchKey) {
      query += OrderQueries.getlistOrderHistoryQuerySearchPart();
      parameters.push({
        name: '@wildcard',
        value: searchKey,
      });
    }
    return query;
  }

  static async getAllTransactionsFiltersAdmin() {
    const orderContainer = await OrderDal.getOrderContainer();
    const querySpec = {
      query: OrderQueries.getAllTransactionsQueryFilters(),
    };
    const result = await orderContainer.items.query(querySpec).fetchAll();
    return result?.resources;
  }

  static async searchOrFilterOrListAllTransactions(params) {
    const {
      pageSize,
      continuationToken: token,
      key: searchKey,
      filters,
    } = params;
    const orderContainer = await OrderDal.getOrderContainer();
    let query = OrderQueries.getAllTransactionsQuery();
    const parameters = [];
    query = OrderDal.updateQueryForFiltersAdmin(filters, parameters, query);
    query = OrderDal.updateQueryForSearchKey(searchKey, query, parameters);
    const querySpec = {
      query,
      parameters,
    };
    const continuationToken = token || undefined;
    const result = await orderContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
    return {
      data: result.resources,
      nextPageToken: result.continuationToken,
    };
  }

  static updateQueryForFiltersAdmin(filters, parameters, baseQuery) {
    if (!filters) return baseQuery;

    const filterClauses = OrderDal.allApplicableFiltersAdmin(
      filters,
      parameters
    );
    if (filterClauses.length > 0) {
      baseQuery += ` AND `;
      baseQuery += ` ${filterClauses.join(' AND ')}`;
    }
    return baseQuery;
  }

  static updateQueryForSearchKey(searchKey, query, parameters) {
    if (searchKey) {
      query += OrderQueries.getAllTransactionsQuerySearchPart();
      parameters.push({
        name: '@wildcard',
        value: searchKey,
      });
    }
    return query;
  }

  static async viewTransactionDetails(params) {
    const orderContainer = await OrderDal.getOrderContainer();
    const querySpec = {
      query: OrderQueries.getOrderByIdQuery(),
      parameters: [
        {
          name: '@id',
          value: params.id,
        },
      ],
    };
    const result = await orderContainer.items.query(querySpec).fetchAll();
    if (result.resources.length === 0) return null;
    return result.resources[0];
  }

  static async averageOrderTransactionSize() {
    const orderContainer = await OrderDal.getOrderContainer();
    const { resources } = await orderContainer.items
      .query(OrderQueries.getAverageOrderTransactionSizeQuery())
      .fetchAll();
    return resources;
  }

  static async updateOrderStatus(params) {
    const orderContainer = await OrderDal.getOrderContainer();
    const updateOperations = [
      {
        op: 'set',
        path: `/status`,
        value: params.status,
      },
      {
        op: 'set',
        path: `/updated_by`,
        value: params.loggedUser,
      },
      {
        op: 'set',
        path: '/updatedByName',
        value: params.loggedUser.name,
      },
      {
        op: 'set',
        path: '/lastUpdatedDate',
        value: new Date(Date.now()),
      },
    ];
    if (params.status === SETTLED) {
      updateOperations.push({
        op: 'set',
        path: `/settlement_date`,
        value: new Date(Date.now()),
      });
      const archiveDate = new Date();
      archiveDate.setFullYear(archiveDate.getFullYear() + 1);
      updateOperations.push({
        op: 'set',
        path: `/archive_date`,
        value: archiveDate,
      });
    }
    const { resource: updatedDoc } = await orderContainer
      .item(params.task.id, params.task.id)
      .patch(updateOperations);
    return updatedDoc;
  }

  static async getByIndex(parameter, value) {
    const orderContainer = await OrderDal.getOrderContainer();
    const querySpec = {
      query: `SELECT * FROM c WHERE c.${parameter} = @key`,
      parameters: [{ name: '@key', value }],
    };
    const { resources } = await orderContainer.items
      .query(querySpec)
      .fetchAll();
    return resources[0] ? resources[0] : null;
  }

  static async getByOrganisationId(organisationId) {
    const orderContainer = await OrderDal.getOrderContainer();
    const querySpec = {
      query: `SELECT * FROM c WHERE c.user_organisation.id = @organisationId AND c.user_organisation.is_deleted = false`,
      parameters: [{ name: '@organisationId', value: organisationId }],
    };
    const { resources } = await orderContainer.items
      .query(querySpec)
      .fetchAll();
    return resources;
  }

  static async updateByPatch(documentId, keyToUpdate, value) {
    const orderContainer = await OrderDal.getOrderContainer();
    const updateOperations = [
      {
        op: 'set',
        path: `/${keyToUpdate}`,
        value,
      },
    ];
    const { resource: updatedDoc } = await orderContainer
      .item(documentId, documentId)
      .patch(updateOperations);
    return updatedDoc;
  }

  static async listAllTransactionsContainer() {
    const orderContainer = await OrderDal.getOrderContainer();
    const querySpec = {
      query: OrderQueries.listAllTransactionsContainer(),
    };
    const result = await orderContainer.items.query(querySpec).fetchAll();
    return result.resources;
  }

  static async listAllTransactionsForCSV() {
    const orderContainer = await OrderDal.getOrderContainer();
    const querySpec = {
      query: OrderQueries.getAllTransactionsForCSVQuery(),
    };
    const result = await orderContainer.items.query(querySpec).fetchAll();
    return {
      data: result.resources,
    };
  }

  static async sellerDashBoardData(sellerOrganisationId) {
    const orderContainer = await OrderDal.getOrderContainer();
    let query = OrderQueries.listAllSellerTransactions();
    query += OrderQueries.listAllSellerSettledTransactionsWherePart();
    const querySpec = {
      query,
      parameters: [
        { name: '@sellerOrganisationId', value: sellerOrganisationId },
      ],
    };
    const result = await orderContainer.items.query(querySpec).fetchAll();
    return result?.resources;
  }

  static async searchOrFilterOrListAllSellerTransactions(
    sellerOrganisationId,
    searchKey,
    filters,
    token,
    pageSize
  ) {
    const orderContainer = await OrderDal.getOrderContainer();
    let query = OrderQueries.listAllSellerTransactions();
    const parameters = [
      { name: '@sellerOrganisationId', value: sellerOrganisationId },
    ];
    if (searchKey) {
      query += OrderQueries.listAllSellerTransactionsSearchPart();
      parameters.push({
        name: '@wildcard',
        value: searchKey,
      });
    }
    if (filters && (filters?.transactionStatus || filters?.orderDate)) {
      query = OrderDal.applyFiltersOnSellerTransactions(
        filters,
        parameters,
        query
      );
    }

    const querySpec = {
      query,
      parameters,
    };
    const continuationToken = token || undefined;
    const result = await orderContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
    return {
      data: result?.resources,
      continuationToken: result?.continuationToken,
    };
  }

  static async getSellerTransactionFilters(sellerOrganisationId) {
    try {
      const orderContainer = await OrderDal.getOrderContainer();

      const querySpec = {
        query: OrderQueries.getFiltersForAllSellerTransactions(),
        parameters: [
          { name: '@sellerOrganisationId', value: sellerOrganisationId },
        ],
      };
      const result = await orderContainer.items.query(querySpec).fetchAll();
      return result?.resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async viewSellerTransactionDetails(params) {
    const orderContainer = await OrderDal.getOrderContainer();
    const querySpec = {
      query: OrderQueries.getSellerOrderByIdQuery(),
      parameters: [
        {
          name: '@id',
          value: params.id,
        },
        {
          name: '@orgId',
          value: params.orgId,
        },
        {
          name: '@programId',
          value: params.programId,
        },
      ],
    };
    const result = await orderContainer.items.query(querySpec).fetchAll();
    if (result.resources.length === 0) return null;
    return result.resources[0];
  }

  static applyFiltersOnSellerTransactions(filters, parameters, query) {
    if (filters?.transactionStatus) {
      parameters.push({
        name: '@transactionStatus',
        value: filters?.transactionStatus,
      });
      query += ` AND c.status = @transactionStatus`;
    }

    if (filters?.orderDate) {
      parameters.push({
        name: '@orderDate',
        value: filters?.orderDate,
      });
      query += ` AND CONTAINS(c.order_date, @orderDate, true)`;
    }
    return query;
  }

  static async sellerOrganisationLastPurchaseDate(
    sellerOrganisationId,
    programIds
  ) {
    const stringIds = programIds.map((id) => `'${id}'`).join(', ');
    const orderContainer = await OrderDal.getOrderContainer();
    let query = OrderQueries.getLastPurchaseDate();
    query += `AND program.id IN (${stringIds})`;
    query += OrderQueries.orderByQuery();
    const querySpec = {
      query,
      parameters: [
        { name: '@sellerOrganisationId', value: sellerOrganisationId },
      ],
    };
    const result = await orderContainer.items.query(querySpec).fetchAll();
    return result?.resources;
  }

  static async getTransactionForCsv(id) {
    const orderContainer = await OrderDal.getOrderContainer();
    const querySpec = {
      query: OrderQueries.getTransactionForCsvQuery(),
      parameters: [{ name: '@id', value: id }],
    };
    const result = await orderContainer.items.query(querySpec).fetchAll();
    return result.resources ? result.resources : null;
  }
}
module.exports = OrderDal;
