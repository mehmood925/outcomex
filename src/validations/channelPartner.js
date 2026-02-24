const Joi = require('joi');
const { safeString } = require('../helper/customValidation');

module.exports.listChannelPartnerPreferences = Joi.object({
  url: safeString.string().htmlStrip().withoutEquals().required(),
});
