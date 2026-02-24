const NotificationDal = require('../dal/notification');

class NotificationService {
  static async listUserNotifications(params) {
    return NotificationDal.listNotifications(params);
  }

  static async createNotification(params) {
    return NotificationDal.create(params);
  }

  static async updateNotification(params) {
    return NotificationDal.updateByPatch(
      params.notificationId,
      params.isRead,
      'is_read'
    );
  }

  static async getUnReadNotificationsCounter(params) {
    return NotificationDal.getUnReadNotificationsCounter(params.receiverId);
  }
}

module.exports = NotificationService;
