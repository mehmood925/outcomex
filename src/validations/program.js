const Joi = require('joi');
const {
  safeString,
  validOrganizationIdPatterns,
} = require('../helper/customValidation');

module.exports.listAllSimilarProgramsSeller = Joi.object({
  pageSize: Joi.number().strict().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).required(),
});

module.exports.searchOrFilterOrListAllOutcomesSeller = Joi.object({
  key: safeString.string().htmlStrip().allow(null).required(),
  pageSize: Joi.number().strict().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).required(),
  filters: Joi.object({
    outcome: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    cpo: Joi.number().min(0).allow(null),
  }).required(),
});

module.exports.searchOrFilterOrListAllProgramsSeller = Joi.object({
  key: safeString.string().htmlStrip().withoutEquals().allow(null).required(),
  pageSize: Joi.number().strict().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).required(),
  filters: Joi.object({
    country: Joi.array().items(Joi.string()).required(),
    impactArea: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    outcome: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    subImpactArea: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
  }).required(),
});

module.exports.searchOrFilterOrListAllProgramsAdmin = Joi.object({
  key: safeString.string().htmlStrip().withoutEquals().allow(null).required(),
  pageSize: Joi.number().strict().required(),
  pageNumber: Joi.number().strict().required(),
  filters: Joi.object({
    status: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    programName: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    producerName: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    programType: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
  }).required(),
});

module.exports.listAllPrograms = Joi.object({
  pageSize: Joi.number().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).required(),
  filters: Joi.object({
    country: Joi.array().items(Joi.string()).required(),
    impactArea: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    outcome: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    subImpactArea: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    beneficiaryType: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    program: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    organisation: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    portfolio: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .required(),
    month: Joi.number().allow(null),
  }).required(),
});

module.exports.filterAllPrograms = Joi.object({
  filters: Joi.object({
    country: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .allow(null, ''),
    impactArea: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .allow(null, ''),
    outcome: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .allow(null, ''),
    subImpactArea: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .allow(null, ''),
    beneficiaryType: Joi.array().items(Joi.string()).allow(null, ''),
    program: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .allow(null, ''),
    organisation: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .allow(null, ''),
    portfolio: Joi.array()
      .items(safeString.string().htmlStrip().withoutEquals())
      .allow(null, ''),
    month: Joi.number().allow(null),
  })
    .required()
    .allow(null, ''),
});

module.exports.searchPrograms = Joi.object({
  key: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.getSingleProgram = Joi.object({
  programId: safeString.string().htmlStrip().required(),
});

module.exports.listOrganisationPrograms = Joi.object({
  pageSize: Joi.number().required(),
  organisationId: validOrganizationIdPatterns.required(),
  continuationToken: safeString.string().htmlStrip().allow(null).optional(),
});

module.exports.updateProgramStatus = Joi.object({
  programId: safeString.string().htmlStrip().required(),
  status: Joi.string()
    .valid('listed', 'delisted', 'active', 'deactivated')
    .required(),
});

module.exports.listOutcomesToTransfer = Joi.object({
  pageSize: Joi.number().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).optional(),
  buyerOrgId: validOrganizationIdPatterns.allow(null).required(),
  sellerOrgId: validOrganizationIdPatterns.required(),
});

module.exports.updateProgramStatusBySeller = Joi.object({
  programId: safeString.string().htmlStrip().required(),
  status: Joi.string().valid('listed', 'delisted').required(),
});

module.exports.viewProducerDetailsForSellerOutcomeManagement = Joi.object({
  outcomeId: safeString.string().htmlStrip().required(),
});

module.exports.assignOutcomeToSellerOrg = Joi.object({
  outcomes: Joi.array().items(safeString.string().htmlStrip()),
  sellerOrgId: safeString.string().htmlStrip().required(),
});

module.exports.uploadMedia = Joi.object({
  outcomeId: safeString.string().htmlStrip().required(),
  url: Joi.string().allow(null),
});
