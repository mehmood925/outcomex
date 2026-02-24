class BuyerOrganisationProgramQueries {
  static getBuyerOrganisationProgramsByMonthQuery() {
    return `SELECT COUNT(program) AS totalProgramsSupported, SUM(program.total_outcome) AS totalOutcomesPurchased, SUM(program.total_spending) AS totalValueSpent FROM c 
      JOIN program IN c.program 
      JOIN buyer IN program.buyer 
      JOIN purchases IN buyer.purchases
      WHERE c.buyer_organisation.id = @organisation_id AND c.buyer_organisation.is_deleted = false`;
  }

  static getBuyerOrganisationProgramsQuery() {
    return `SELECT DISTINCT program.id, program.buyer, program.total_outcome, 
      program.total_spending, program.portfolio, program.title, program.description,
      program.producer_organisation, program.channel_partner, program.program_primary_focus_area,
      program.program_primary_impact_area, program.program_dates, program.beneficiary_type,
      program.beneficiary_age_percentage, program.beneficiary_other_percentage, 
      program.beneficiary_gender_percentage, program.location, program.program_primary_outcome_name  FROM c 
        JOIN program IN c.program 
        JOIN buyer IN program.buyer 
        JOIN purchases IN buyer.purchases
        WHERE c.buyer_organisation.id = @organisation_id AND c.buyer_organisation.is_deleted = false`;
  }

  static getBuyerOrganisationProgramByOrganisationIdQuery() {
    return `select * from c where c.buyer_organisation.id = @organisationId AND c.buyer_organisation.is_deleted = false`;
  }

  static getBuyerProgramsByProgramIdsQuery() {
    return `SELECT DISTINCT program.id ,
      program.title, program.description, program.producer_organisation,
      program.beneficiary_type,
      program.location, 
      program.total_outcome,
      program.buyer,
      program.total_spending  
        FROM c 
        JOIN program IN c.program 
        WHERE c.buyer_organisation.id = @organisation_id AND c.buyer_organisation.is_deleted = false`;
  }

  static getAnnualSpendQuery() {
    return `SELECT SUM(purchase.total_cost) AS averageAnnualSpend FROM c 
    JOIN program IN c.program 
    JOIN buyer IN program.buyer 
    JOIN purchase IN buyer.purchases 
    WHERE purchase.date >= DateTimeAdd("yyyy", -1, GetCurrentDateTime()) AND c.buyer_organisation.is_deleted = false`;
  }
}

module.exports = BuyerOrganisationProgramQueries;
