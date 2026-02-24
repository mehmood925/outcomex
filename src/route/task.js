const express = require('express');
const validationMiddleware = require('../middleware/validation');
const { strictAuthMiddleware } = require('../middleware/auth');
const TaskController = require('../controller/task');
const TaskValidations = require('../validations/task');

const { OX_ADMIN_TYPE } = require('../constant/constants');

const router = express.Router();

router.get(
  '/admin/get-filters-for-all-tasks',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  TaskController.getFilterForAllTasks
);

router.post(
  '/admin/search-or-filter-or-list-all-tasks',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(TaskValidations.searchOrListAllTasks),
  TaskController.searchOrFilterOrListAllTasks
);

router.post(
  '/admin/view-task-detail',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(TaskValidations.viewTaskDetail),
  TaskController.viewTaskDetail
);

router.post(
  '/admin/assign-task',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(TaskValidations.assignTask),
  TaskController.assignTask
);

module.exports = router;
