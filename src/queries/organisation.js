class OrganisationQueries {
  static getOrganisationByDocId() {
    return `SELECT * FROM c WHERE c.id = @id AND c.is_deleted=false`;
  }

  static getOrganisationByKeyQuery(parameter) {
    return `SELECT * FROM c WHERE c.${parameter} = @key AND c.is_deleted=false`;
  }

  static getVerifiedOrganisationQuery(parameter) {
    return `SELECT * FROM c WHERE c.${parameter} = @key AND c.onboarding_status='completed' AND c.is_deleted=false`;
  }

  static getAllExpiredOrganisationsQuery() {
    return `SELECT * FROM c 
    WHERE c.onboarding_status = 'completed' 
    AND c.diligence_expiration_date <= GetCurrentDateTime() 
    AND c.latest_status ='approved' AND c.is_deleted=false`;
  }

  static getOrganisationByKeyLowerQuery(parameter) {
    return `SELECT * FROM c WHERE LOWER(c.${parameter}) = LOWER(@key) AND c.is_deleted=false`;
  }

  static getAllApprovedOrganisationsQuery() {
    return `SELECT c.id, c.title, c.type FROM c WHERE c.latest_status='approved' AND c.is_deleted=false`;
  }

  static getAllOrganisationsQuery() {
    return `SELECT c.id, c.title, c.latest_status, c.latest_status_date, c.latest_status_updated_by, c.account_request_date, c.account_approval_date, c.approved_by, c.entity_type_data, c.channel_partner.name, c.created_at, c.diligence_expiration_date, c.channel_partner
      FROM c
      WHERE c.type=@OrgType AND c.is_deleted=false`;
  }

  static getAllOrganisationsQuerySearchPart() {
    return ` AND (
      CONTAINS(c.title, @wildcard, true)
      OR CONTAINS(c.entity_type_data.entity_type, @wildcard, true)
      OR CONTAINS(c.entity_type_data.entity_value, @wildcard, true)
      OR CONTAINS(c.channel_partner.name, @wildcard, true)
    )`;
  }

  static getAllDiligenceExpiredOrganisationsQuery() {
    return `SELECT c.id FROM c 
    WHERE c.onboarding_status = 'completed' 
    AND c.diligence_expiration_date <= GetCurrentDateTime() 
    AND c.latest_status ='Diligence Expired' AND c.is_deleted=false`;
  }

  static getAllOrganisationsExpiringInEightWeeks() {
    return `SELECT * FROM c 
      WHERE c.onboarding_status = 'completed' 
      AND c.diligence_expired_notification_sent = @notificationSent
      AND c.diligence_expiration_date <= @eightWeeksDate 
      AND c.latest_status ='Diligence Expired' 
      AND c.is_deleted = false`;
  }

  static viewProducerDetailsForSellerOutcomeManagement() {
    return `SELECT 
    c.id,
    c.logo,
    c.website AS url,
    c.title,
    c.description,
    c.entityType,
    c.footprint,
    c.annual_revenue,
    c.impact_area_info AS focusArea,
    c.preferred_location AS preferredLocation 
    FROM c 
    WHERE c.id = @orgId`;
  }
}

module.exports = OrganisationQueries;
