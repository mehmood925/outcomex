const logger = require('../common/logger');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const UserService = require('../service/user');

function isInvitationValid(inviterRole, inviteeRole) {
  const validRoleCombinations = {
    oxAdmin: ['oxAdmin', 'cpAdmin', 'buyer', 'seller'],
    cpAdmin: ['cpAdmin', 'buyer'],
    buyer: ['buyer'],
    seller: ['seller'],
  };
  return (
    validRoleCombinations[inviterRole] &&
    validRoleCombinations[inviterRole].includes(inviteeRole)
  );
}

function validateLoggedInUserEmail(invitees, targetEmail) {
  invitees.forEach((email) => {
    if (email === targetEmail) {
      throw new CustomError(ERROR_CODES.INVITATION_VALIDATION);
    }
  });
  return true;
}

function findUniqueEmails(inviteesFromDB) {
  const uniqueEmailsSet = new Set(
    inviteesFromDB.map((invitee) => invitee.email)
  );
  return [...uniqueEmailsSet];
}

function validateExistingUsers(invitees, uniqueEmailFromDB) {
  invitees.forEach((email) => {
    if (uniqueEmailFromDB.includes(email)) {
      throw new CustomError(ERROR_CODES.INVITATION_VALIDATION);
    }
  });
}

function validateBuyerInvitationPayload(req) {
  if (!req.body.organisation || !req.body.channelPartner) {
    throw new CustomError(ERROR_CODES.BUYER_INVITATION_PAYLOAD_VALIDATION);
  }
}

async function invitationValidationMiddleware(req, res, next) {
  try {
    if (isInvitationValid(req.headers.loggedUser.role, req.body.inviteeRole)) {
      if (req.body.inviteeRole === 'buyer') {
        validateBuyerInvitationPayload(req);
      }
      const inviteesFromDB = await UserService.validateInvitees(
        req.body.invitees
      );
      if (inviteesFromDB.length > 0) {
        const uniqueEmails = findUniqueEmails(inviteesFromDB);
        validateExistingUsers(req.body.invitees, [
          ...uniqueEmails,
          req.headers.loggedUser.email,
        ]);
        return next();
      }
      validateLoggedInUserEmail(
        req.body.invitees,
        req.headers.loggedUser.email
      );
      return next();
    }
    throw new CustomError(ERROR_CODES.UNAUTHORIZED);
  } catch (error) {
    logger.log('error', 'policy list error ', { meta: { error: error.stack } });
    next(error);
  }
  return next();
}

module.exports = {
  invitationValidationMiddleware,
};
