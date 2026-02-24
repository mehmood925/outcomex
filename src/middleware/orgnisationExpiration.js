const logger = require('../common/logger');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const OrganisationService = require('../service/organisation');
const {
  ADMIN_ORGANISTAION_ID,
  DILIGENCE_EXPIRED_STATUS,
} = require('../constant/constants');

async function organisationExpirationMiddleware(req, res, next) {
  try {
    const organisationId = req.headers.loggedUser.organisation.id;
    if (organisationId === ADMIN_ORGANISTAION_ID) {
      return next();
    }
    const organisation = await OrganisationService.getByIndex(
      'id',
      organisationId
    );
    if (organisation.latest_status === DILIGENCE_EXPIRED_STATUS) {
      throw new CustomError(ERROR_CODES.ORGANISATION_DILIGENCE_EXPIRED);
    }
    return next();
  } catch (error) {
    logger.log('error', 'policy list error ', { meta: { error: error.stack } });
    next(error);
  }
  return next();
}

module.exports = {
  organisationExpirationMiddleware,
};
