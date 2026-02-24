const Joi = require('joi');
const {
  validOrganizationIdPatterns,
  safeString,
  programIdPattern,
} = require('../helper/customValidation');

const purchaseSchema = Joi.object({
  no_of_units: Joi.number(),
  cost: Joi.number(),
  date: Joi.date().iso(),
});

const buyerSchema = Joi.object({
  id: Joi.string().guid(),
  purchases: Joi.array().items(purchaseSchema),
});

const programSchema = Joi.object({
  id: programIdPattern.required(),
  buyer: Joi.array().items(buyerSchema),
  total_outcome: Joi.number(),
  total_spending: Joi.number(),
  portfolio: Joi.array().items(safeString.string().htmlStrip().withoutEquals()),
  title: safeString.string().htmlStrip().withoutEquals(),
  description: safeString.string().htmlStrip().withoutEquals(),
  producer_organisation: Joi.object({
    id: validOrganizationIdPatterns.required(),
    title: safeString.string().htmlStrip().withoutEquals().required(),
    description: safeString.string().htmlStrip().withoutEquals(),
    annual_revenue: Joi.number().min(0),
    footprint: safeString.string().htmlStrip().withoutEquals(),
  }),
  channel_partner: Joi.object({
    id: safeString.string().htmlStrip(),
    name: safeString.string().htmlStrip().withoutEquals(),
    url: safeString.string().htmlStrip().withoutEquals(),
    email: Joi.string().email(),
  }),
  program_primary_focus_area: safeString.string().htmlStrip().withoutEquals(),
  program_primary_impact_area: safeString.string().htmlStrip().withoutEquals(),
  secondary_impact_area_name: Joi.array().items(
    safeString.string().htmlStrip().withoutEquals()
  ),
  secondary_focus_area_name: Joi.array().items(
    safeString.string().htmlStrip().withoutEquals()
  ),
  beneficiary_type: safeString.string().htmlStrip().withoutEquals(),
  beneficiary_age_percentage: Joi.array().items(
    Joi.object({
      key: safeString.string().htmlStrip().withoutEquals(),
      value: Joi.number(),
    })
  ),
  beneficiary_ethnicity_percentage: Joi.array().items(
    Joi.object({
      key: safeString.string().htmlStrip().withoutEquals(),
      value: Joi.number(),
    })
  ),
  beneficiary_other_percentage: Joi.array().items(
    Joi.object({
      key: safeString.string().htmlStrip().withoutEquals(),
      value: Joi.number(),
    })
  ),
  beneficiary_gender_percentage: Joi.array().items(
    Joi.object({
      key: safeString.string().htmlStrip().withoutEquals(),
      value: Joi.number(),
    })
  ),
  location: Joi.array().items(
    Joi.object({
      country: safeString.string().htmlStrip().withoutEquals(),
    })
  ),
  program_primary_outcome_name: safeString.string().htmlStrip().withoutEquals(),
  secondary_outcome_name: Joi.array().items(
    safeString.string().htmlStrip().withoutEquals()
  ),
});

module.exports.buyerPrograms = Joi.object({
  buyerPrograms: Joi.array().items(programSchema).required(),
});
