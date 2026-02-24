const logger = require('../common/logger');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const OrganisationService = require('../service/organisation');
const {
  ADMIN_ORGANISTAION_ID,
  APPROVED,
  DILIGENCE_EXPIRED_STATUS,
} = require('../constant/constants');

async function organisationValidationMiddleware(req, res, next) {
  try {
    const organisationId = req.headers.loggedUser.organisation.id;
    if (organisationId === ADMIN_ORGANISTAION_ID) {
      return next();
    }
    const organisation = await OrganisationService.getByIndex(
      'id',
      organisationId
    );
    if (
      organisation?.latest_status === APPROVED ||
      organisation?.latest_status === DILIGENCE_EXPIRED_STATUS
    ) {
      return next();
    }
    throw new CustomError(ERROR_CODES.ORGANISATION_NOT_APPROVED);
  } catch (error) {
    logger.log('error', 'policy list error ', { meta: { error: error.stack } });
    next(error);
  }
  return next();
}

module.exports = {
  organisationValidationMiddleware,
};
