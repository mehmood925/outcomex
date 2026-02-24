const Joi = require(`joi`);

const { safeString, programIdPattern } = require('../helper/customValidation');

module.exports.searchOrFilterOrlistOrderHistory = Joi.object({
  pageSize: Joi.number().required(),
  pageNumber: Joi.number().required(),
  key: safeString.string().htmlStrip().withoutEquals().allow(null).required(),
  filters: Joi.object({
    producerName: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    orderStatus: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    orderDate: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    settlementDate: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
  }).required(),
});

module.exports.placeOrder = Joi.object({
  program: Joi.array()
    .items(
      Joi.object({
        id: programIdPattern.required(),
        units_purchased: Joi.number().min(1).max(100000).required(),
      })
    )
    .required(),
});

module.exports.searchOrFilterOrListAllTransactions = Joi.object({
  continuationToken: safeString.string().htmlStrip().allow(null).optional(),
  pageSize: Joi.number().required(),
  key: safeString.string().htmlStrip().withoutEquals().allow(null).required(),
  filters: Joi.object({
    sellerName: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    buyerName: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    orderStatus: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
  }).required(),
});

module.exports.viewTransactionDetails = Joi.object({
  id: safeString.string().htmlStrip().required(),
});

module.exports.updateOrder = Joi.object({
  id: safeString.string().htmlStrip().required(),
  status: Joi.string().valid('settled', 'cancelled').required(),
});

module.exports.transferOutcomes = Joi.object({
  isNormalOrder: Joi.boolean().required(),
  toOrg: safeString.string().htmlStrip().required(),
  fromOrg: safeString.string().htmlStrip().required(),
  program: Joi.array()
    .items(
      Joi.object({
        id: programIdPattern.required(),
        units_purchased: Joi.number().required(),
      })
    )
    .required(),
});

module.exports.searchOrFilterOrListSellerTransactions = Joi.object({
  continuationToken: safeString.string().htmlStrip().allow(null).optional(),
  pageSize: Joi.number().required(),
  key: safeString.string().htmlStrip().withoutEquals().allow(null).required(),
  filters: Joi.object({
    transactionStatus: Joi.string()
      .valid('order-initiated', 'cancelled', 'settled')
      .allow(null)
      .required(),
    orderDate: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
  }).required(),
});

module.exports.getTransactionForCsv = Joi.object({
  id: safeString.string().htmlStrip().required(),
});
