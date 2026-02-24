const Joi = require('joi');
const { safeString } = require('../helper/customValidation');

module.exports.createPortfolio = Joi.object({
  name: safeString.string().htmlStrip().withoutEquals().required(),
  description: safeString.string().htmlStrip().withoutEquals().required(),
});

const preferredLocationSchema = Joi.array()
  .items(
    Joi.object({
      country: safeString.string().htmlStrip().withoutEquals(),
      regions: Joi.array().items(
        safeString.string().htmlStrip().withoutEquals()
      ),
    })
  )
  .required();

const impactAreaInfoSchema = Joi.array().items(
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
);

const beneficiaryInfoSchema = Joi.object({
  type: Joi.array().items(safeString.string().htmlStrip().withoutEquals()),
  classification: Joi.array().items(
    safeString.string().htmlStrip().withoutEquals()
  ),
});

module.exports.updatePortfolio = Joi.object({
  id: safeString.string().htmlStrip().required(),
  name: safeString.string().htmlStrip().withoutEquals().required(),
  description: safeString
    .string()
    .htmlStrip()
    .withoutEquals()
    .allow('')
    .required(),
  geography: preferredLocationSchema,
  impactAreas: impactAreaInfoSchema,
  beneficiaries: beneficiaryInfoSchema,
  additionalPreferences: safeString
    .string()
    .htmlStrip()
    .withoutEquals()
    .allow(''),
  programIds: Joi.array().items(safeString.string().htmlStrip()),
});

module.exports.viewPortfolio = Joi.object({
  portfolioId: safeString.string().htmlStrip().allow(null).required(),
});

module.exports.addPortfolioImpacts = Joi.object({
  portfolioId: safeString.string().htmlStrip(),
  impactAreas: Joi.array().items(
    Joi.object({
      id: safeString.string().htmlStrip(),
      title: safeString.string().htmlStrip().withoutEquals(),
      description: safeString.string().htmlStrip().withoutEquals(),
      code: safeString.string().htmlStrip().withoutEquals(),
      sub_impacts: Joi.array().items(
        Joi.object({
          id: safeString.string().htmlStrip(),
          title: safeString.string().htmlStrip().withoutEquals(),
          description: safeString.string().htmlStrip().withoutEquals(),
          code: safeString.string().htmlStrip().withoutEquals(),
        })
      ),
    })
  ),
});

module.exports.addPortfolioGeography = Joi.object({
  portfolioId: safeString.string().htmlStrip(),
  geography: Joi.array().items(
    Joi.object({
      country: safeString.string().htmlStrip().withoutEquals(),
      regions: Joi.array().items(
        safeString.string().htmlStrip().withoutEquals()
      ),
    })
  ),
});

module.exports.addPortfolioBeneficiaries = Joi.object({
  portfolioId: safeString.string().htmlStrip(),
  beneficiaries: Joi.object({
    type: Joi.array().items(safeString.string().htmlStrip().withoutEquals()),
    classification: Joi.array().items(
      safeString.string().htmlStrip().withoutEquals()
    ),
  }),
});

module.exports.addPortfolioAdditionalPreferences = Joi.object({
  portfolioId: safeString.string().htmlStrip(),
  additionalPreferences: safeString.string().htmlStrip().withoutEquals(),
});

module.exports.addPortfolioPrograms = Joi.object({
  portfolioId: safeString.string().htmlStrip(),
  programIds: Joi.array().items(safeString.string().htmlStrip()),
});

module.exports.searchOrListPortfolio = Joi.object({
  key: safeString.string().htmlStrip().withoutEquals().allow(null).required(),
});

module.exports.getSinglePortfolioForCSV = Joi.object({
  portfolioId: safeString.string().htmlStrip().allow(null).required(),
});
