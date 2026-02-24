const logger = require('../common/logger');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const { verifyToken } = require('../utils/jwt');
const Userdal = require('../dal/user');
const { responseHandler } = require('../utils/response');
const SUCCESS_CODES = require('../constant/successMessage');
const OrganisationController = require('../controller/organisation');
const { OUTCOMESX_ORG } = require('../constant/constants');

function verifyInvitedByandInviteeRole(user, invitationParams) {
  return (
    user.invited_by &&
    user.invited_by.id === invitationParams.invitedById &&
    user.invited_by.role === invitationParams.invitedByRole &&
    user.role === invitationParams.inviteeRole
  );
}

async function updateInvitation(userId, updatedUser, key) {
  await Userdal.updateByPatch(userId, updatedUser, key);
}

async function validateUser(user, invitationParams) {
  if (user.length === 0) throw new CustomError(ERROR_CODES.USER_NOT_FOUND);
  if (user[0].is_verified) throw new CustomError(ERROR_CODES.ALREADY_VERIFIED);
  if (user[0].organisation.title !== OUTCOMESX_ORG) {
    await OrganisationController.validateOrganisation(user[0].organisation?.id);
  }
  const isValid = verifyInvitedByandInviteeRole(user[0], invitationParams);
  if (!isValid) {
    throw new CustomError(ERROR_CODES.UNAUTHORIZED);
  }
}

async function invitationVerificationMiddleware(req, res, next) {
  try {
    const decoded = await verifyToken(req.body.token);
    if (!decoded) {
      throw new CustomError(ERROR_CODES.UNAUTHENTICATED);
    }
    const user = await Userdal.getByIndex('email', decoded?.data?.inviteeEmail);
    await validateUser(user, decoded.data);
    await updateInvitation(user[0].id, true, 'is_verified');
    return responseHandler({
      response: res,
      ...SUCCESS_CODES.DEFAULT,
      result: user[0],
      isSuccess: true,
    });
  } catch (error) {
    logger.log('error', 'policy list error ', { meta: { error: error.stack } });
    next(error);
  }
  return next();
}

module.exports = {
  invitationVerificationMiddleware,
};
