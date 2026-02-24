const NotificationService = require('../service/notification');
const { responseHandler } = require('../utils/response');
const SUCCESS_CODES = require('../constant/successMessage');

class NotificationController {
  static async listNotifications(req, res, next) {
    try {
      const result = await NotificationService.listUserNotifications({
        receiver_id: req.body.receiverId,
        pageSize: req.body.pageSize,
        pageNumber: req.body.pageNumber,
        type: req.body.type,
      });
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async updateNotification(req, res, next) {
    try {
      await NotificationService.updateNotification(req.body);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: true,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async getUnReadNotificationsCounter(req, res, next) {
    try {
      const result = await NotificationService.getUnReadNotificationsCounter(
        req.body
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }
}

module.exports = NotificationController;
