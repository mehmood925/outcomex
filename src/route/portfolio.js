const express = require('express');
const validationMiddleware = require('../middleware/validation');
const { authMiddleware, strictAuthMiddleware } = require('../middleware/auth');
const PortfolioValidation = require('../validations/portfolio');
const PortfolioController = require('../controller/portfolio');
const { OX_ADMIN_TYPE } = require('../constant/constants');
const {
  organisationValidationMiddleware,
} = require('../middleware/organisationValidation');

const router = express.Router();

router.post(
  '/create-portfolio',
  authMiddleware,
  validationMiddleware(PortfolioValidation.createPortfolio),
  organisationValidationMiddleware,
  PortfolioController.createPortfolio
);

router.post(
  '/update-portfolio',
  authMiddleware,
  validationMiddleware(PortfolioValidation.updatePortfolio),
  organisationValidationMiddleware,
  PortfolioController.updatePortfolio
);

router.post(
  '/view-portfolio',
  authMiddleware,
  validationMiddleware(PortfolioValidation.viewPortfolio),
  organisationValidationMiddleware,
  PortfolioController.viewPortfolio
);

router.post(
  '/add-portfolio-impacts',
  authMiddleware,
  validationMiddleware(PortfolioValidation.addPortfolioImpacts),
  organisationValidationMiddleware,
  PortfolioController.addPortfolioImpacts
);

router.post(
  '/add-portfolio-geography',
  authMiddleware,
  validationMiddleware(PortfolioValidation.addPortfolioGeography),
  organisationValidationMiddleware,
  PortfolioController.addPortfolioGeography
);

router.post(
  '/add-portfolio-beneficiaries',
  authMiddleware,
  validationMiddleware(PortfolioValidation.addPortfolioBeneficiaries),
  PortfolioController.addPortfolioBeneficiaries
);

router.post(
  '/add-portfolio-additional-preferences',
  authMiddleware,
  validationMiddleware(PortfolioValidation.addPortfolioAdditionalPreferences),
  organisationValidationMiddleware,
  PortfolioController.addPortfolioAdditionalPreferences
);

router.get(
  '/list-available-programs',
  authMiddleware,
  organisationValidationMiddleware,
  PortfolioController.listAvailablePrograms
);

router.post(
  '/add-portfolio-programs',
  authMiddleware,
  validationMiddleware(PortfolioValidation.addPortfolioPrograms),
  organisationValidationMiddleware,
  PortfolioController.addPortfolioPrograms
);

router.get(
  '/list-buyer-portfolio',
  authMiddleware,
  organisationValidationMiddleware,
  PortfolioController.listBuyerPortfolio
);

router.post(
  '/admin/list-buyer-portfolio',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(PortfolioValidation.searchOrListPortfolio),
  PortfolioController.listAllBuyerPortfolios
);

router.post(
  '/admin/list-all-portfolios-for-csv',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  PortfolioController.listAllPortfoliosForCSV
);

router.get(
  '/admin/get-single-portfolio-for-csv',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(PortfolioValidation.getSinglePortfolioForCSV),
  PortfolioController.getSinglePortfolioForCSV
);
module.exports = router;
