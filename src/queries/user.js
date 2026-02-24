class UserQueries {
  static validateInvitees = () =>
    `select c.email from c where c.is_deleted=false AND c.email `;

  static validateBuyerOrganisation = () =>
    `select c.id from c where c.id = @userId AND c.organisation.id = @organisationId `;

  static getUsersByStatusQuery = () =>
    `select * from c where c.organisation.id = @organisationId AND c.is_deleted = false AND c.organisation.is_deleted = false AND c.status != "invited"`;
}

module.exports = UserQueries;
