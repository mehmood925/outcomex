const Joi = require('joi');
const { safeString } = require('../helper/customValidation');

module.exports.searchOrListAllTasks = Joi.object({
  pageSize: Joi.number().required(),
  continuationToken: safeString.string().htmlStrip().allow(null).optional(),
  key: safeString.string().htmlStrip().withoutEquals().allow(null).required(),
  filters: Joi.object({
    taskType: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    status: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    assignedAdmin: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
    taskOpenDate: safeString
      .string()
      .htmlStrip()
      .withoutEquals()
      .allow(null)
      .required(),
  }).required(),
});

module.exports.viewTaskDetail = Joi.object({
  id: safeString.string().htmlStrip().required(),
});

module.exports.assignTask = Joi.object({
  taskId: safeString.string().htmlStrip().required(),
  assignee: safeString.string().htmlStrip().withoutEquals().required(),
});

module.exports.updateTask = Joi.object({
  id: safeString.string().htmlStrip().required(),
  status: Joi.string()
    .valid(
      'initiated',
      'invited',
      'in-review',
      'approved',
      'settled',
      'rejected',
      'cancelled'
    )
    .required(),
});
