const Joi = require('joi');
const {
  validOrganizationIdPatterns,
  safeString,
} = require('../helper/customValidation');

module.exports.saveOrganisationInfo = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
  entity_type_data: Joi.object({
    entity_type: safeString.string().htmlStrip().withoutEquals().required(),
    entity_value: safeString.string().htmlStrip().withoutEquals().required(),
  }),
  country: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.updateOrganisation = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
  entityTypeData: Joi.object({
    entity_type: safeString.string().htmlStrip().withoutEquals().required(),
    entity_value: safeString.string().htmlStrip().withoutEquals().required(),
  }),
  country: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.validOrganisationId = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
});

module.exports.updateImpactArea = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
  impactAreas: Joi.array().items(
    Joi.object({
      impactAreaId: Joi.number(),
      subImpactAreas: Joi.array().items(
        Joi.object({
          subImpactAreaId: Joi.number(),
        })
      ),
    })
  ),
});

module.exports.renewOrgDiligence = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
});

module.exports.createOrganisation = Joi.object({
  organisationName: safeString.string().htmlStrip().withoutEquals().required(),
  channelPartnerName: safeString.string().htmlStrip().allow(null).optional(),
  email: safeString.string().htmlStrip().withoutEquals().email().required(),
  organisationType: Joi.string().valid('buyer', 'seller').required(),
});

module.exports.listOrganisationAndUsers = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
  pageSize: Joi.number().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).optional(),
});

module.exports.organisationTypeValidation = Joi.object({
  organisationType: Joi.string().valid('buyer', 'seller').required(),
});

module.exports.updateOrgStatus = Joi.object({
  id: safeString.string().htmlStrip().required(),
  status: Joi.string().valid('approved', 'rejected', 'in-review').required(),
});

module.exports.listAndSearchOrFilterOrganisation = Joi.object({
  key: safeString.string().htmlStrip().withoutEquals().allow(null).required(),
  filters: Joi.object({
    latestStatus: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    organisationName: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    entityType: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    entityValue: safeString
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
    latestStatusAdmin: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    approvedByAdmin: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    diligenceExpirationDate: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
  }).required(),
  organisationType: Joi.string().valid('buyer', 'seller').required(),
  pageSize: Joi.number().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).optional(),
});

module.exports.updateSellerOrganisation = Joi.object({
  entityType: safeString.string().htmlStrip().withoutEquals(),
  title: safeString.string().htmlStrip().withoutEquals(),
  footprint: safeString.string().htmlStrip().withoutEquals(),
  website: safeString.string().htmlStrip().withoutEquals(),
});

module.exports.updateSellerOrganisationLogo = Joi.object({
  orgId: safeString.string().htmlStrip().required(),
});
