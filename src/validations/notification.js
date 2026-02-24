const Joi = require(`joi`);

const { safeString } = require('../helper/customValidation');

module.exports.listNotifications = Joi.object({
  pageSize: Joi.number().required(),
  pageNumber: Joi.number().required(),
  receiverId: safeString.string().htmlStrip().required(),
  type: Joi.string().valid('buyer', 'seller', 'oxAdmin', 'cpAdmin').required(),
});

module.exports.updateNotification = Joi.object({
  notificationId: safeString.string().htmlStrip().required(),
  isRead: Joi.boolean().required(),
});

module.exports.unReadNotificationsCounter = Joi.object({
  receiverId: safeString.string().htmlStrip().required(),
});
