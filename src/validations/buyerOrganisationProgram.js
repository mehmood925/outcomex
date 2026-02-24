const Joi = require('joi');
const {
  validOrganizationIdPatterns,
  programIdPattern,
  safeString,
} = require('../helper/customValidation');

module.exports.getBuyerOrganisationPrograms = Joi.object({
  filters: Joi.object({
    organisationId: validOrganizationIdPatterns.required(),
    beneficiaryType: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    portfolio: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .allow(null),
    impactArea: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    month: Joi.number().allow(null),
    outcomeType: safeString.string().htmlStrip().withoutEquals().allow(null),
    location: safeString.string().htmlStrip().withoutEquals().allow(null),
    additionalCategory: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null),
    genderCategory: safeString.string().htmlStrip().withoutEquals().allow(null),
    ageCategory: safeString.string().htmlStrip().withoutEquals().allow(null),
    minRevenue: Joi.number().allow(null),
    maxRevenue: Joi.number().allow(null),
    footprint: safeString.string().htmlStrip().withoutEquals().allow(null),
    programId: programIdPattern.allow(null),
  }),
});

module.exports.buyerOrgProgramsFilter = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
});

module.exports.getBuyerDashboardInsights = Joi.object({
  filters: Joi.object({
    organisationId: validOrganizationIdPatterns.required(),
    month: Joi.number().optional().allow(null),
    week: Joi.boolean().optional().allow(null),
  }),
});
