const express = require('express');
const NotificationController = require('../controller/notification');
const validationMiddleware = require('../middleware/validation');
const NotificationValidation = require('../validations/notification');
const { authMiddleware } = require('../middleware/auth');

const notificationRouter = express.Router();

notificationRouter.post(
  '/list-notifications',
  authMiddleware,
  validationMiddleware(NotificationValidation.listNotifications),
  NotificationController.listNotifications
);

notificationRouter.post(
  '/update-notification',
  authMiddleware,
  validationMiddleware(NotificationValidation.updateNotification),
  NotificationController.updateNotification
);

notificationRouter.post(
  '/get-unread-notifications-counter',
  authMiddleware,
  validationMiddleware(NotificationValidation.unReadNotificationsCounter),
  NotificationController.getUnReadNotificationsCounter
);

module.exports = notificationRouter;
