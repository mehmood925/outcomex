class OrderQueries {
  static getlistOrderHistoryQueryFilters() {
    return `SELECT 
    program.producer.name AS impact_producer,
    c.status FROM c
    JOIN program IN c.program
    WHERE c.user_organisation.id = @orgId
    AND c.user_organisation.is_deleted = false`;
  }

  static getlistOrderHistoryQuery() {
    return `SELECT 
    c.id AS order_id, 
    c.user.id AS user_id, 
    program.title AS program_title,
    program.primary_outcome_info.program_primary_outcome_name AS program_primary_outcome_name,
    program.producer.name AS impact_producer,
    program.ppo,
    program.units_purchased,
    program.total_price,
    program.id AS program_id,
    c.order_date, 
    c.archive_date, 
    c.settlement_date, 
    c.lastUpdatedDate,
    c.status FROM c
    JOIN program IN c.program
    WHERE c.user_organisation.id = @orgId
    AND c.user_organisation.is_deleted = false`;
  }

  static getlistOrderHistoryQuerySearchPart() {
    return ` AND (CONTAINS(program.producer.name, @wildcard, true)
    OR CONTAINS(program.primary_outcome_info.program_primary_outcome_name, @wildcard, true)
    OR CONTAINS(program.title, @wildcard, true))`;
  }

  static getlistOrderHistoryQueryOrderByPart() {
    return ` ORDER BY c.order_date DESC OFFSET @skip LIMIT @pageSize`;
  }

  static getAllTransactionsQueryFilters() {
    return `SELECT c.user.name AS buyer_name, program.producer.name AS impact_producer, c.status
    FROM c
    JOIN program IN c.program WHERE c.user_organisation.is_deleted = false`;
  }

  static getAllTransactionsQuery() {
    return `SELECT 
    c.id AS order_id,
    program.id AS program_id,
    c.user.id AS buyer_id, 
    c.user.name AS buyer_name, 
    program.producer.name AS impact_producer,
    c.user.name AS initiated_user,
    c.order_date, 
    c.archive_date, 
    c.settlement_date, 
    c.updatedByName AS updated_by, 
    c.lastUpdatedDate AS last_updated_at,
    c.status,
    program.title AS program_title,
    program.primary_outcome_info.program_primary_outcome_name AS program_primary_outcome_name,
    program.ppo,
    program.units_purchased,
    program.total_price FROM c
    JOIN program IN c.program WHERE c.user_organisation.is_deleted = false`;
  }

  static getAllTransactionsQuerySearchPart() {
    return ` AND (
      CONTAINS(c.user.name, @wildcard, true)
      OR CONTAINS(c.id, @wildcard, true)
      OR CONTAINS(program.title, @wildcard, true)
      OR CONTAINS(c.status, @wildcard, true)
      OR CONTAINS(program.producer.name, @wildcard, true)
    )`;
  }

  static getAverageOrderTransactionSizeQuery() {
    return `SELECT SUM(program.ppo * program.units_purchased) AS sumOfAllPurchaseOrders , COUNT(1) AS numberOfOrders
      FROM c
      JOIN program IN c.program 
      WHERE c.user_organisation.is_deleted = false`;
  }

  static getOrderByIdQuery() {
    return `SELECT 
    c.id, 
    c.user, 
    c.user_organisation,
    c.program,
    c.status,
    c.settlement_date,
    c.archive_date,
    c.order_date,
    c.updated_by,
    c.lastUpdatedDate AS last_updated_at
    FROM c WHERE c.id = @id AND c.user_organisation.is_deleted = false`;
  }

  static listAllTransactionsContainer() {
    return `SELECT 
    c.id AS order_id,
    program.id AS program_id,
    c.user.id AS buyer_id, 
    c.user.name AS buyer_name, 
    program.producer.name AS impact_producer,
    c.user.name AS initiated_user,
    c.user_organisation.title AS organisation,
    c.order_date, 
    c.archive_date, 
    c.settlement_date, 
    c.updatedByName AS updated_by, 
    c.lastUpdatedDate AS last_updated_at,
    c.status,
    program.title AS program_title,
    program.primary_outcome_info.program_primary_outcome_name AS program_primary_outcome_name,
    program.ppo,
    program.units_purchased FROM c
    JOIN program IN c.program`;
  }

  static getAllTransactionsForCSVQuery() {
    return `SELECT 
    c.id AS transaction_id,
    c.status AS transaction_status,
    c.lastUpdatedDate AS transaction_updated_date,
    program.producer.name AS impact_producer,
    program.primary_outcome_info.program_primary_outcome_name AS outcome,
    program.title AS program_name,
    program.id AS program_id,
    program.units_purchased AS no_of_outcomes,
    program.ppo,
    program.total_price AS total_spend,
    c.order_date, 
    c.settlement_date, 
    c.archive_date FROM c
    JOIN program IN c.program WHERE c.user_organisation.is_deleted = false`;
  }

  static listAllSellerTransactions() {
    return `SELECT 
    c.id AS order_id,
    program.id AS program_id,
    c.user.id AS buyer_id, 
    c.user.name AS buyer_name, 
    program.producer.name AS impact_producer,
    c.user.name AS initiated_user,
    c.user_organisation.title AS organisation,
    c.order_date, 
    c.archive_date, 
    c.settlement_date, 
    c.updatedByName AS updated_by, 
    c.lastUpdatedDate AS last_updated_at,
    c.status,
    program.title AS program_title,
    program.primary_outcome_info.program_primary_outcome_name AS program_primary_outcome_name,
    program.ppo,
    program.units_purchased,
    program.organisation.id AS producer_id,
    program.total_price,
    program.initial_units,
    program.available_units,
    program.program_dates.program_expired_date,
    program.program_dates.program_listing_date,
    program.status AS program_status,
    program.outcomeAchieved AS outcome_achieved,
    programOrder
    FROM c
    JOIN program IN c.program
    JOIN programOrder IN c["order"]
    WHERE program.organisation.id = @sellerOrganisationId AND programOrder.id = program.id`;
  }

  static listAllSellerTransactionsSearchPart() {
    return ` AND (CONTAINS(c.user.name, @wildcard, true)
    OR CONTAINS(program.producer.name, @wildcard, true)
    OR CONTAINS(program.title, @wildcard, true)
    OR CONTAINS(c.status, @wildcard, true)) `;
  }

  static listAllSellerSettledTransactionsWherePart() {
    return ` AND c.status = 'settled' `;
  }

  static getSellerOrderByIdQuery() {
    return `SELECT 
    c.id AS order_id,
    program.id AS program_id,
    c.user.id AS buyer_id, 
    c.user.name AS buyer_name, 
    program.producer.name AS impact_producer,
    c.user.name AS initiated_user,
    c.user_organisation.title AS organisation,
    c.order_date, 
    c.archive_date, 
    c.settlement_date, 
    c.updatedByName AS updated_by, 
    c.lastUpdatedDate AS last_updated_at,
    c.status,
    program.title AS program_title,
    program.primary_outcome_info.program_primary_outcome_name AS program_primary_outcome_name,
    program.ppo,
    program.units_purchased,
    program.organisation.id AS producer_id,
    program.total_price FROM c
    JOIN program IN c.program
    WHERE c.id = @id AND program.organisation.id = @orgId AND program.id = @programId`;
  }

  static getFiltersForAllSellerTransactions() {
    return `SELECT
    c.order_date, 
    c.status
    FROM c
    JOIN program IN c.program
    WHERE program.organisation.id = @sellerOrganisationId`;
  }

  static orderByQuery() {
    return `ORDER BY c.order_date DESC`;
  }

  static getLastPurchaseDate() {
    return `SELECT 
    c.id AS order_id,
    c.order_date, 
    program.id AS program_id,
    c.status
    FROM c
    JOIN program IN c.program
    JOIN programOrder IN c["order"]
    Where c.status = 'settled' AND program.organisation.id = @sellerOrganisationId AND programOrder.id = program.id
    `;
  }

  static getTransactionForCsvQuery() {
    return `SELECT 
    c.id AS transaction_id,
    c.status AS transaction_status,
    c.lastUpdatedDate AS transaction_updated_date,
    program.producer.name AS impact_producer,
    program.primary_outcome_info.program_primary_outcome_name AS outcome,
    program.title AS program_name,
    program.id AS program_id,
    program.units_purchased AS no_of_outcomes,
    program.ppo,
    program.total_price AS total_spend,
    c.order_date, 
    c.settlement_date, 
    c.archive_date FROM c
    JOIN program IN c.program WHERE c.id = @id AND c.user_organisation.is_deleted = false`;
  }
}

module.exports = OrderQueries;
