const Joi = require('joi');
const {
  safeString,
  validOrganizationIdPatterns,
} = require('../helper/customValidation');

module.exports.saveBeneficiary = Joi.object({
  organisationId: Joi.string().guid().required(),
  beneficiary_info: Joi.object({
    type: Joi.array().items(safeString.string().htmlStrip().withoutEquals()),
    classification: Joi.array().items(
      safeString.string().htmlStrip().withoutEquals()
    ),
  }),
});

module.exports.saveAdditionalPerferences = Joi.object({
  organisationId: Joi.string().guid().required(),
  additionalPreferences: safeString
    .string()
    .htmlStrip()
    .withoutEquals()
    .max(1000)
    .allow(''),
});

module.exports.orgainsationImpactArea = Joi.object({
  organisationId: Joi.string().guid().required(),
});

module.exports.saveFocusArea = Joi.object({
  organisationId: Joi.string().guid().required(),
  impact_area_info: Joi.array()
    .items(
      Joi.object({
        id: safeString.string().htmlStrip().required(),
        code: safeString.string().htmlStrip().withoutEquals().required(),
        title: safeString.string().htmlStrip().withoutEquals().required(),
        description: safeString.string().htmlStrip().withoutEquals().required(),
        sub_impacts: Joi.array()
          .items(
            Joi.object({
              id: safeString.string().htmlStrip().required(),
              code: safeString.string().htmlStrip().withoutEquals().required(),
              title: safeString.string().htmlStrip().withoutEquals().required(),
              description: safeString
                .string()
                .htmlStrip()
                .withoutEquals()
                .required(),
            })
          )
          .min(1)
          .required(),
      })
    )
    .required(),
});

module.exports.savePerferenceLocation = Joi.object({
  organisationId: Joi.string().guid().required(),
  preferred_location: Joi.array()
    .items(
      Joi.object({
        country: safeString.string().htmlStrip().withoutEquals().required(),
        regions: Joi.array().items(
          safeString.string().htmlStrip().withoutEquals()
        ),
      })
    )
    .required(),
});

module.exports.updateOnboardingStatus = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
  onboardingStage: Joi.number().required(),
  onboardingStatus: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.listOrganisationLocations = Joi.object({
  organisationId: Joi.number().required(),
});

module.exports.listOrganisationBeneficiaries = Joi.object({
  organisationId: Joi.number().required(),
});

const preferredLocationSchema = Joi.array().items(
  Joi.object({
    country: safeString.string().htmlStrip().withoutEquals().required(),
    regions: Joi.array().items(safeString.string().htmlStrip().withoutEquals()),
  })
);

const impactAreaInfoSchema = Joi.array().items(
  Joi.object({
    id: safeString.string().htmlStrip().required(),
    code: safeString.string().htmlStrip().withoutEquals().required(),
    title: safeString.string().htmlStrip().withoutEquals().required(),
    description: safeString.string().htmlStrip().withoutEquals().required(),
    sub_impacts: Joi.array().items(
      Joi.object({
        id: safeString.string().htmlStrip().required(),
        code: safeString.string().htmlStrip().withoutEquals().required(),
        title: safeString.string().htmlStrip().withoutEquals().required(),
        description: safeString.string().htmlStrip().withoutEquals().required(),
      })
    ),
  })
);

const beneficiaryInfoSchema = Joi.object({
  type: Joi.array().items(safeString.string().htmlStrip().withoutEquals()),
  classification: Joi.array().items(
    safeString.string().htmlStrip().withoutEquals()
  ),
});

module.exports.updateImpactStrategy = Joi.object({
  organisationId: validOrganizationIdPatterns.required(),
  preferred_location: preferredLocationSchema,
  impact_area_info: impactAreaInfoSchema,
  beneficiary_info: beneficiaryInfoSchema,
  additional_preference: safeString
    .string()
    .htmlStrip()
    .withoutEquals()
    .allow(''),
});

module.exports.saveProfileInfo = Joi.object({
  website: safeString.string().htmlStrip().withoutEquals().required(),
  overview: safeString.string().htmlStrip().withoutEquals().max(150).allow(''),
  footprint: safeString
    .string()
    .valid('Domestic', 'Multinational')
    .htmlStrip()
    .withoutEquals()
    .required(),
  annualRevenue: Joi.number().required(),
  entityType: safeString.string().htmlStrip().withoutEquals().required(),
});
