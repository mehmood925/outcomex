const express = require('express');
const multer = require('multer');
const ProgramController = require('../controller/program');
const ValidationMiddleware = require('../middleware/validation');
const ProgramValidation = require('../validations/program');
const { strictAuthMiddleware, authMiddleware } = require('../middleware/auth');

const {
  OX_ADMIN_TYPE,
  SELLER_USER_TYPE,
  BUYER_USER_TYPE,
} = require('../constant/constants');
const {
  organisationValidationMiddleware,
} = require('../middleware/organisationValidation');

const upload = multer({ dest: 'uploads/' });
const programRouter = express.Router();

programRouter.post(
  '/seller/search-or-filter-or-get-all-outcomes',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  organisationValidationMiddleware,
  ValidationMiddleware(ProgramValidation.searchOrFilterOrListAllOutcomesSeller),
  ProgramController.searchOrFilterOrListAllProgramsOutcomes
);

programRouter.get(
  '/seller/outcomes-filters',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  organisationValidationMiddleware,
  ProgramController.filtersForAllOutcomesSeller
);

programRouter.post(
  '/seller/get-all-similar-programs',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  organisationValidationMiddleware,
  ValidationMiddleware(ProgramValidation.listAllSimilarProgramsSeller),
  ProgramController.listAllSimilarProgramsSeller
);

programRouter.post(
  '/seller/search-or-filter-or-get-all-programs',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  organisationValidationMiddleware,
  ValidationMiddleware(ProgramValidation.searchOrFilterOrListAllProgramsSeller),
  ProgramController.searchOrFilterOrListAllProgramsSeller
);

programRouter.get(
  '/seller/marketplace-filters',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  organisationValidationMiddleware,
  ProgramController.filtersForAllProgramsSeller
);

programRouter.get(
  '/admin/get-all-programs-filters',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  ProgramController.getAllProgramsFilters
);

programRouter.post(
  '/admin/search-or-filter-or-get-all-programs',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  ValidationMiddleware(ProgramValidation.searchOrFilterOrListAllProgramsAdmin),
  ProgramController.searchOrFilterOrListAllProgramsAdmin
);

programRouter.post(
  '/all-programs',
  authMiddleware,
  ValidationMiddleware(ProgramValidation.listAllPrograms),
  organisationValidationMiddleware,
  ProgramController.listAllProgramList
);

programRouter.post(
  '/all-preferred-programs',
  authMiddleware,
  ValidationMiddleware(ProgramValidation.listAllPrograms),
  organisationValidationMiddleware,
  ProgramController.listAllPreferredProgramList
);

programRouter.post(
  '/filter-programs',
  authMiddleware,
  ValidationMiddleware(ProgramValidation.filterAllPrograms),
  organisationValidationMiddleware,
  ProgramController.filtersForAllPrograms
);

programRouter.post(
  '/search-programs',
  authMiddleware,
  ValidationMiddleware(ProgramValidation.searchPrograms),
  ProgramController.searchPrograms
);

programRouter.get(
  '/single-program',
  strictAuthMiddleware([OX_ADMIN_TYPE, BUYER_USER_TYPE, SELLER_USER_TYPE]),
  ValidationMiddleware(ProgramValidation.getSingleProgram),
  ProgramController.getSingleProgram
);

programRouter.get(
  '/list-organisation-programs',
  authMiddleware,
  ValidationMiddleware(ProgramValidation.listOrganisationPrograms),
  ProgramController.listOrganisationPrograms
);

programRouter.post(
  '/admin/update-program-status',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  ValidationMiddleware(ProgramValidation.updateProgramStatus),
  ProgramController.updateProgramStatus
);

programRouter.post(
  '/admin/list-outcomes-to-transfer',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  ValidationMiddleware(ProgramValidation.listOutcomesToTransfer),
  ProgramController.listOutcomesToTransfer
);

programRouter.post(
  '/seller/update-program-status',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  ValidationMiddleware(ProgramValidation.updateProgramStatusBySeller),
  ProgramController.updateProgramStatus
);

programRouter.post(
  '/seller/view-producer-detail-for-seller-outome-management',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  ValidationMiddleware(
    ProgramValidation.viewProducerDetailsForSellerOutcomeManagement
  ),
  ProgramController.viewProducerDetailsForSellerOutcomeManagement
);

programRouter.post(
  '/admin/assign-outcome-to-seller-org',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  ValidationMiddleware(ProgramValidation.assignOutcomeToSellerOrg),
  ProgramController.assignOutcomeToSellerOrg
);

programRouter.post(
  '/seller/upload-file',
  upload.single('file'),
  strictAuthMiddleware([SELLER_USER_TYPE]),
  ValidationMiddleware(ProgramValidation.uploadMedia),
  ProgramController.uploadFile
);

programRouter.post(
  '/seller/upload-url',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  ValidationMiddleware(ProgramValidation.uploadMedia),
  ProgramController.uploadUrl
);

programRouter.get(
  '/seller/my-outcome-management-stats',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  organisationValidationMiddleware,
  ProgramController.getMyOutcomeManagementStats
);
module.exports = programRouter;
