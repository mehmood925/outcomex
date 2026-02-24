const multer = require('multer');
const express = require('express');
const OrganisationController = require('../controller/organisation');
const validationMiddleware = require('../middleware/validation');
const OrganisationValidation = require('../validations/organisation');
const { strictAuthMiddleware, authMiddleware } = require('../middleware/auth');
const { OX_ADMIN_TYPE, SELLER_USER_TYPE } = require('../constant/constants');

const upload = multer({ dest: 'uploads/' });
const organisationRouter = express.Router();

organisationRouter.post(
  '/save-organisation-info',
  authMiddleware,
  validationMiddleware(OrganisationValidation.saveOrganisationInfo),
  OrganisationController.saveOrganisationInfo
);

organisationRouter.post(
  '/update-organisation',
  authMiddleware,
  validationMiddleware(OrganisationValidation.updateOrganisation),
  OrganisationController.updateOrganisation
);

organisationRouter.get(
  '/get-organisation',
  authMiddleware,
  validationMiddleware(OrganisationValidation.validOrganisationId),
  OrganisationController.getOrganisation
);

organisationRouter.get(
  '/get-countries-and-entity-types',
  authMiddleware,
  OrganisationController.getCountriesAndEntityTypes
);

organisationRouter.post(
  '/admin/renew-org-diligence',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrganisationValidation.renewOrgDiligence),
  OrganisationController.renewOrgDiligence
);

organisationRouter.get(
  '/admin/list-of-approved-organisations',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  OrganisationController.getAllApprovedOrganisations
);

organisationRouter.post(
  '/admin/create-organisation',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrganisationValidation.createOrganisation),
  OrganisationController.createNewOrganisation
);

organisationRouter.post(
  '/admin/get-organisation-stats',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrganisationValidation.organisationTypeValidation),
  OrganisationController.getOrganisationsSummary
);

organisationRouter.post(
  '/admin/get-filters-for-all-organisations',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrganisationValidation.organisationTypeValidation),
  OrganisationController.getFiltersForAllOrganisations
);

organisationRouter.post(
  '/admin/search-or-filter-or-list-all-organisations',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(
    OrganisationValidation.listAndSearchOrFilterOrganisation
  ),
  OrganisationController.searchOrFilterOrListAllOrganisationsForAdmin
);

organisationRouter.post(
  '/admin/get-organisation-and-associated-users',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrganisationValidation.listOrganisationAndUsers),
  OrganisationController.getOrganisationAndAssociatedUsers
);

organisationRouter.delete(
  '/admin/delete-organisation',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrganisationValidation.validOrganisationId),
  OrganisationController.deleteOrgAndUsers
);

organisationRouter.post(
  '/admin/update-org-status',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrganisationValidation.updateOrgStatus),
  OrganisationController.updateOrgStatus
);

organisationRouter.post(
  '/seller/update-organisation',
  authMiddleware,
  validationMiddleware(OrganisationValidation.updateSellerOrganisation),
  OrganisationController.updateSellerOrganisation
);

organisationRouter.post(
  '/seller/update-organisation-logo',
  upload.single('file'),
  strictAuthMiddleware([SELLER_USER_TYPE]),
  validationMiddleware(OrganisationValidation.updateSellerOrganisationLogo),
  OrganisationController.updateSellerOrganisationLogo
);
module.exports = organisationRouter;
