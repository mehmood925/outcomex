const WebPubSubManager = require('../common/webPubSubManager');
const Notifications = require('../constant/notifications');
const NotificationService = require('../service/notification');
const logger = require('../common/logger');

class NotificationUtils {
  static prepareNotification(
    title,
    description,
    routeKey,
    receiverId,
    type,
    logo
  ) {
    return {
      title,
      description,
      is_read: false,
      created_at: new Date(),
      route_key: routeKey,
      receiver_id: receiverId,
      type,
      logo,
    };
  }

  static async createAndPublishMessage(userId, notification) {
    const createdNotification =
      await NotificationService.createNotification(notification);
    await WebPubSubManager.publishMessage(userId, {
      ...notification,
      id: createdNotification.id,
    });
  }

  static buyerOrganisationDiligenceExpired(userIds, logo) {
    return new Promise((resolve, reject) => {
      const promises = userIds.map(async (userId) => {
        try {
          const diligenceMessage = Notifications.DILIGENCE_EXPIRED_MESSAGE();
          const notification = NotificationUtils.prepareNotification(
            Notifications.DILIGENCE_EXPIRED_TITLE(),
            diligenceMessage.message,
            diligenceMessage.routeKey,
            userId,
            'buyer',
            logo
          );
          await NotificationUtils.createAndPublishMessage(userId, notification);
          return true;
        } catch (error) {
          logger.error('Error creating notification:', error);
          return false;
        }
      });

      Promise.all(promises)
        .then((results) => {
          const allSucceeded = results.every((result) => result === true);
          if (allSucceeded) {
            resolve(true);
          } else {
            reject(new Error('Failed to create and send all notifications'));
          }
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static buyerOrganisationDiligenceExpiredEightWeeks(adminIds, logo) {
    return new Promise((resolve, reject) => {
      const promises = adminIds.map(async (adminId) => {
        try {
          const diligenceMessage =
            Notifications.DILIGENCE_EXPIRED_EIGHT_WEEKS_MESSAGE();
          const notification = NotificationUtils.prepareNotification(
            Notifications.DILIGENCE_EXPIRED_TITLE(),
            diligenceMessage.message,
            diligenceMessage.routeKey,
            adminId,
            'buyer',
            logo
          );
          await NotificationUtils.createAndPublishMessage(
            adminId,
            notification
          );
          return true;
        } catch (error) {
          logger.error('Error creating notification:', error);
          return false;
        }
      });

      Promise.all(promises)
        .then((results) => {
          const allSucceeded = results.every((result) => result === true);
          if (allSucceeded) {
            resolve(true);
          } else {
            reject(new Error('Failed to create and send all notifications'));
          }
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static async outcomesTransferredInAccount(buyerId, outcomesDetail, logo) {
    try {
      const transferredMessage =
        Notifications.OUTCOMES_TRANSFERRED_IN_MESSAGE(outcomesDetail);
      const notification = NotificationUtils.prepareNotification(
        Notifications.OUTCOMES_TRANSFERRED_TITLE(),
        transferredMessage.message,
        transferredMessage.routeKey,
        buyerId,
        'buyer',
        logo
      );
      await NotificationUtils.createAndPublishMessage(buyerId, notification);
      return true;
    } catch (error) {
      logger.error('Error creating notification:', error);
      return false;
    }
  }

  static async outcomesTransferredOutOfAccount(buyerId, outcomesDetail, logo) {
    try {
      const transferredMessage =
        Notifications.OUTCOMES_TRANSFERRED_OUT_MESSAGE(outcomesDetail);
      const notification = NotificationUtils.prepareNotification(
        Notifications.OUTCOMES_TRANSFERRED_TITLE(),
        transferredMessage.message,
        transferredMessage.routeKey,
        buyerId,
        'buyer',
        logo
      );
      await NotificationUtils.createAndPublishMessage(buyerId, notification);
      return true;
    } catch (error) {
      logger.error('Error creating notification:', error);
      return false;
    }
  }

  static async orderInitiated(buyerId, outcomesDetail, logo) {
    try {
      const transferredMessage =
        Notifications.ORDER_INITIATED_MESSAGE(outcomesDetail);
      const notification = NotificationUtils.prepareNotification(
        Notifications.ORDER_INITIATED_TITLE(),
        transferredMessage.message,
        transferredMessage.routeKey,
        buyerId,
        'buyer',
        logo
      );
      await NotificationUtils.createAndPublishMessage(buyerId, notification);
      return true;
    } catch (error) {
      logger.error('Error creating notification:', error);
      return false;
    }
  }

  static orderCompleted(buyerId, outcomesDetail, logo) {
    return new Promise((resolve, reject) => {
      try {
        const transferredMessage =
          Notifications.ORDER_COMPLETED_MESSAGE(outcomesDetail);
        const notification = NotificationUtils.prepareNotification(
          Notifications.ORDER_COMPLETED_TITLE(),
          transferredMessage.message,
          transferredMessage.routeKey,
          buyerId,
          'buyer',
          logo
        );
        NotificationUtils.createAndPublishMessage(buyerId, notification)
          .then(() => resolve(true))
          .catch((error) => reject(error));
      } catch (error) {
        logger.error('Error creating notification:', error);
        reject(error);
      }
    });
  }

  static orderCancelled(buyerId, outcomesDetail, logo) {
    return new Promise((resolve, reject) => {
      try {
        const transferredMessage =
          Notifications.ORDER_CANCELLED_MESSAGE(outcomesDetail);
        const notification = NotificationUtils.prepareNotification(
          Notifications.ORDER_CANCELLED_TITLE(),
          transferredMessage.message,
          transferredMessage.routeKey,
          buyerId,
          'buyer',
          logo
        );
        NotificationUtils.createAndPublishMessage(buyerId, notification)
          .then(() => resolve(true))
          .catch((error) => reject(error));
        resolve(true);
      } catch (error) {
        logger.error('Error creating notification:', error);
        reject(error);
      }
    });
  }

  static async outcomesArchived(buyerId, outcomesDetail, logo) {
    try {
      const transferredMessage =
        Notifications.OUTCOMES_ARCHIVED_MESSAGE(outcomesDetail);
      const notification = NotificationUtils.prepareNotification(
        Notifications.OUTCOMES_ARCHIVED_TITLE(),
        transferredMessage.message,
        transferredMessage.routeKey,
        buyerId,
        'buyer',
        logo
      );
      await NotificationUtils.createAndPublishMessage(buyerId, notification);
      return true;
    } catch (error) {
      logger.error('Error creating notification:', error);
      return false;
    }
  }
}

module.exports = NotificationUtils;
