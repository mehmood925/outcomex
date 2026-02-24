const express = require('express');
const validationMiddleware = require('../middleware/validation');
const UserController = require('../controller/user');
const userValidations = require('../validations/user');
const { strictAuthMiddleware, authMiddleware } = require('../middleware/auth');
const {
  invitationValidationMiddleware,
} = require('../middleware/invitationValidation');
const {
  invitationVerificationMiddleware,
} = require('../middleware/invitationVerification');
const {
  organisationValidationMiddleware,
} = require('../middleware/organisationValidation');

const {
  OX_ADMIN_TYPE,
  BUYER_USER_TYPE,
  SELLER_USER_TYPE,
} = require('../constant/constants');

const userRouter = express.Router();

userRouter.get(
  '/admin/all-users-filters',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  UserController.getAllUsersFiltersForAdmin
);

userRouter.post(
  '/admin/search-or-filter-or-list-all-users',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(userValidations.getAllUsersofAllOrganisationsForAdmin),
  UserController.getAllUsersofAllOrganisationsForAdmin
);

userRouter.post(
  '/buyer-signup',
  validationMiddleware(userValidations.buyerSignup),
  UserController.buyerSignup
);

userRouter.post(
  '/admin/user-invitation-signup',
  validationMiddleware(userValidations.userSignup),
  UserController.userSignup
);

userRouter.post(
  '/admin/user-signin',
  validationMiddleware(userValidations.login),
  UserController.userLogin
);

userRouter.post('/verify-buyer', UserController.verifyBuyer);

userRouter.post('/resend-link', UserController.resendVerificationLink);

userRouter.post(
  '/buyer-signin',
  validationMiddleware(userValidations.login),
  UserController.login
);

userRouter.post(
  '/forget-password',
  validationMiddleware(userValidations.forgetPassword),
  UserController.forgetPassword
);

userRouter.post(
  '/admin/reset-user-password',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(userValidations.forgetPassword),
  UserController.forgetPasswordAdmin
);

userRouter.post(
  '/reset-password',
  validationMiddleware(userValidations.resetPassword),
  UserController.resetPassword
);

userRouter.post(
  '/invite-users',
  authMiddleware,
  organisationValidationMiddleware,
  validationMiddleware(userValidations.inviteUsers),
  invitationValidationMiddleware,
  UserController.inviteUsers
);

userRouter.post(
  '/update-password',
  authMiddleware,
  validationMiddleware(userValidations.updatePassword),
  UserController.updatePassword
);

userRouter.post(
  '/list-organisation-users',
  strictAuthMiddleware([BUYER_USER_TYPE]),
  organisationValidationMiddleware,
  validationMiddleware(userValidations.listOrganisationUsers),
  UserController.listOrganisationUsers
);

userRouter.post(
  '/update-profile',
  authMiddleware,
  validationMiddleware(userValidations.updateProfile),
  UserController.updateProfile
);

userRouter.post(
  '/verify-invitation',
  validationMiddleware(userValidations.verifyUser),
  invitationVerificationMiddleware
);

userRouter.get(
  '/list-all-users',
  authMiddleware,
  organisationValidationMiddleware,
  validationMiddleware(userValidations.getAllUsersofAllOrganisations),
  UserController.getAllUsersofAllOrganisationsByType
);

userRouter.get(
  '/admin/list-all-admins',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  UserController.listAllAdmins
);

userRouter.delete(
  '/delete-user',
  strictAuthMiddleware([BUYER_USER_TYPE]),
  organisationValidationMiddleware,
  validationMiddleware(userValidations.validUserId),
  UserController.deleteBuyer
);

userRouter.post(
  '/admin/list-admins',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(userValidations.listAdmins),
  UserController.listAdmins
);

userRouter.delete(
  '/admin/delete-user',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(userValidations.validUserId),
  UserController.softDeleteUser
);

userRouter.post(
  '/seller/seller-signup',
  validationMiddleware(userValidations.sellerSignup),
  UserController.sellerSignup
);

userRouter.post(
  '/seller/seller-signin',
  validationMiddleware(userValidations.login),
  UserController.sellerLogin
);

userRouter.delete(
  '/seller/delete-user',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  validationMiddleware(userValidations.validUserId),
  UserController.deleteSeller
);

userRouter.post(
  '/seller/list-organisation-users',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  validationMiddleware(userValidations.listOrganisationUsers),
  UserController.listOrganisationUsers
);

userRouter.post(
  '/admin/get-organisation-users',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(userValidations.getAllOrganisationUsers),
  UserController.getOrganisationUsers
);

module.exports = userRouter;
