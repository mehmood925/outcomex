const {
  APPROVED,
  REJECTED,
  INACTIVE,
  BUYER_USER_TYPE,
} = require('../constant/constants');
const UserService = require('../service/user');
const InvitationUtils = require('./invitationUtils');
const ProducerEmailUtils = require('./producerEmailUtils');

class OrganisationUtils {
  static async prepareOrganisationUserParams(organisationId) {
    const orgUsers =
      await UserService.retrieveOrganizationUsers(organisationId);
    const users = InvitationUtils.compileOrganisationInvitees(orgUsers);
    return { orgUsers, users };
  }

  static async handleOrgApprovalInvitation(
    req,
    organisationId,
    organisationType
  ) {
    const { orgUsers, users } =
      await OrganisationUtils.prepareOrganisationUserParams(organisationId);
    if (orgUsers.length > 0) {
      if (organisationType === BUYER_USER_TYPE) {
        InvitationUtils.sendOrganisationApprovalEmail(
          users,
          req,
          orgUsers[0].organisation.title
        );
      } else {
        ProducerEmailUtils.sendProducerOrganisationApprovalEmail(users, req);
      }
    }
  }

  static async handleOrgRejectionNotification(
    req,
    organisationId,
    organisationType
  ) {
    const { users } =
      await OrganisationUtils.prepareOrganisationUserParams(organisationId);
    if (users.length > 0) {
      if (organisationType === BUYER_USER_TYPE) {
        InvitationUtils.sendOrganisationRejectionEmail(users, req);
      } else {
        ProducerEmailUtils.sendProducerOrganisationRejectionEmail(users, req);
      }
    }
  }

  static async handleOrgDisableNotification(
    req,
    organisationId,
    organisationType
  ) {
    const { orgUsers, users } =
      await OrganisationUtils.prepareOrganisationUserParams(organisationId);
    if (orgUsers.length > 0) {
      if (organisationType === BUYER_USER_TYPE) {
        InvitationUtils.sendOrganisationDisableEmail(
          users,
          req,
          orgUsers[0].organisation.title
        );
      } else {
        ProducerEmailUtils.sendProducerOrganisationDisableEmail(
          users,
          req,
          orgUsers[0].organisation.title
        );
      }
    }
  }

  static async handleOrganisationStatus(req, organisationId, organisationType) {
    switch (req.body.status) {
      case APPROVED:
        await OrganisationUtils.handleOrgApprovalInvitation(
          req,
          organisationId,
          organisationType
        );
        break;
      case REJECTED:
        await OrganisationUtils.handleOrgRejectionNotification(
          req,
          organisationId,
          organisationType
        );
        break;
      case INACTIVE:
        await OrganisationUtils.handleOrgDisableNotification(
          req,
          organisationId,
          organisationType
        );
        break;
      default:
        break;
    }
  }
}

module.exports = OrganisationUtils;
