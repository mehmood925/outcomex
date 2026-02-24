const express = require('express');
const validationMiddleware = require('../middleware/validation');
const { authMiddleware } = require('../middleware/auth');
const BuyerOrgProgramValid = require('../validations/buyerOrganisationProgram');
const BuyerOrganisationProgram = require('../controller/buyerOrgranisationProgram');
const {
  organisationValidationMiddleware,
} = require('../middleware/organisationValidation');

const router = express.Router();

router.post(
  '/get-buyer-org-programs-stats',
  authMiddleware,
  validationMiddleware(BuyerOrgProgramValid.getBuyerOrganisationPrograms),
  organisationValidationMiddleware,
  BuyerOrganisationProgram.getBuyerOrganisationPrograms
);

router.post(
  '/filter-buyer-program',
  authMiddleware,
  validationMiddleware(BuyerOrgProgramValid.buyerOrgProgramsFilter),
  organisationValidationMiddleware,
  BuyerOrganisationProgram.getBuyerFilter
);

router.post(
  '/report-csv-data',
  authMiddleware,
  organisationValidationMiddleware,
  BuyerOrganisationProgram.reportCsvData
);

router.post(
  '/get-buyer-dashboard-insights',
  authMiddleware,
  validationMiddleware(BuyerOrgProgramValid.getBuyerDashboardInsights),
  organisationValidationMiddleware,
  BuyerOrganisationProgram.getBuyerDashboardInsights
);

module.exports = router;
