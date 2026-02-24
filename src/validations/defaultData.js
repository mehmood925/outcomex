const Joi = require('joi');
const { safeString } = require('../helper/customValidation');

const defaultValuesEnums = ['impactAreaInfo', 'beneficiaryInfo', 'countries'];

module.exports.listDefaultData = Joi.object({
  key: safeString
    .string()
    .valid(...defaultValuesEnums)
    .htmlStrip()
    .withoutEquals()
    .required(),
});
