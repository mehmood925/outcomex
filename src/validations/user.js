const Joi = require('joi');
const {
  safeString,
  validOrganizationIdPatterns,
} = require('../helper/customValidation');

module.exports.buyerSignup = Joi.object({
  name: safeString.string().htmlStrip().withoutEquals().required(),
  email: safeString.string().htmlStrip().withoutEquals().email().required(),
  password: safeString
    .string()
    .htmlStrip()
    .min(8)
    .regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9\s]).*$/)
    .required(),
  organisationName: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.userSignup = Joi.object({
  name: safeString.string().htmlStrip().withoutEquals().required(),
  email: safeString.string().htmlStrip().withoutEquals().email().required(),
  password: safeString
    .string()
    .htmlStrip()
    .min(8)
    .regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9\s]).*$/)
    .required(),
});

module.exports.createOrganisation = Joi.object({
  name: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.verifyUser = Joi.object({
  token: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.login = Joi.object({
  email: safeString.string().htmlStrip().withoutEquals().email().required(),
  password: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.forgetPassword = Joi.object({
  email: safeString.string().htmlStrip().withoutEquals().email().required(),
});

module.exports.verifyForgetPasswordToken = Joi.object({
  token: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.resetPassword = Joi.object({
  password: safeString
    .string()
    .htmlStrip()
    .min(8)
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&-])[A-Za-z\d@$!%*?&-]+$/
    )
    .required(),
  token: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.inviteUsers = Joi.object({
  organisation: Joi.object({
    id: validOrganizationIdPatterns,
    title: safeString.string().htmlStrip().withoutEquals(),
  }),
  channelPartner: Joi.object({
    id: safeString.string().htmlStrip(),
    name: safeString.string().htmlStrip().withoutEquals(),
    url: safeString.string().htmlStrip().withoutEquals(),
    email: safeString.string().htmlStrip().withoutEquals().email(),
  }),
  invitees: Joi.array()
    .items(safeString.string().htmlStrip().withoutEquals().email())
    .min(1)
    .required(),
  inviteeRole: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.sortUsers = Joi.object({
  filter: safeString.string().htmlStrip().withoutEquals().required(),
  users: Joi.array().items(Joi.object()).required(),
  order: safeString
    .string()
    .htmlStrip()
    .withoutEquals()
    .valid('asc', 'des')
    .required(),
});

module.exports.deleteInviteUsers = Joi.object({
  id: Joi.number().required(),
});

module.exports.editUserName = Joi.object({
  username: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.orgainsationInfo = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
});

module.exports.updatePassword = Joi.object({
  oldPassword: safeString.string().htmlStrip().withoutEquals().required(),
  newPassword: safeString
    .string()
    .htmlStrip()
    .min(8)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
    .required(),
});

module.exports.updateProfile = Joi.object({
  name: safeString.string().htmlStrip().withoutEquals().required(),
  email: safeString.string().htmlStrip().withoutEquals().email().required(),
  termsAccepted: Joi.boolean().optional().allow(null),
});

module.exports.getAllUsersofAllOrganisationsForAdmin = Joi.object({
  key: safeString.string().htmlStrip().withoutEquals().allow(null).required(),
  pageSize: Joi.number().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).optional(),
  filters: Joi.object({
    status: Joi.string()
      .valid('in-active', 'active', 'invited')
      .allow(null)
      .required(),
    organisation: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    channelPartner: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
  }).required(),
});

module.exports.getAllUsersofAllOrganisations = Joi.object({
  type: safeString
    .string()
    .htmlStrip()
    .withoutEquals()
    .valid('buyer', 'seller'),
  pageSize: Joi.number().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).optional(),
});

module.exports.listOrganisationUsers = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
  pageSize: Joi.number().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).optional(),
});

module.exports.validUserId = Joi.object({
  userId: Joi.string().guid().required(),
});

module.exports.listAdmins = Joi.object({
  pageSize: Joi.number().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).optional(),
});

module.exports.sellerSignup = Joi.object({
  name: safeString.string().htmlStrip().withoutEquals().max(100).required(),
  email: safeString.string().htmlStrip().withoutEquals().email().required(),
  password: safeString
    .string()
    .htmlStrip()
    .min(8)
    .regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9\s]).*$/)
    .required(),
  organisationName: safeString
    .string()
    .htmlStrip()
    .withoutEquals()
    .max(100)
    .required(),
});

module.exports.getAllOrganisationUsers = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
});
