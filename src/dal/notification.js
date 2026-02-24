const { initializeDatabase } = require('../common/cosmos');
const containers = require('../constant/containers');
const NotificationQueries = require('../queries/notification');

class NotificationDal {
  static async getNotificationContainer() {
    const db = await initializeDatabase();
    const notificationContainer = db.container(containers.NOTIFICATION);
    return notificationContainer;
  }

  static async create(document) {
    const notificationContainer =
      await NotificationDal.getNotificationContainer();
    const { resource: createDocument } =
      await notificationContainer.items.create(document);
    return createDocument;
  }

  static async listNotifications(params) {
    const notificationContainer =
      await NotificationDal.getNotificationContainer();
    const querySpec = {
      query: NotificationQueries.listNotifications(),
      parameters: [
        {
          name: '@receiver',
          value: params.receiver_id,
        },
        {
          name: '@type',
          value: params.type,
        },
        {
          name: '@skip',
          value: (params.pageNumber - 1) * params.pageSize,
        },
        {
          name: '@pageSize',
          value: params.pageSize,
        },
      ],
    };

    const { resources } = await notificationContainer.items
      .query(querySpec)
      .fetchAll();
    return resources;
  }

  static async updateAllByPatch(documentId, updateOperations) {
    const notificationContainer =
      await NotificationDal.getNotificationContainer();
    const { resource: updatedDoc } = await notificationContainer
      .item(documentId, documentId)
      .patch(updateOperations);

    return updatedDoc;
  }

  static async updateByPatch(documentId, updatedDocument, keyToUpdate) {
    const notificationContainer =
      await NotificationDal.getNotificationContainer();
    const updateOperations = [
      {
        op: 'set',
        path: `/${keyToUpdate}`,
        value: updatedDocument,
      },
    ];
    const { resource: updatedDoc } = await notificationContainer
      .item(documentId, documentId)
      .patch(updateOperations);
    return updatedDoc;
  }

  static async getUnReadNotificationsCounter(receiverId) {
    const notificationContainer =
      await NotificationDal.getNotificationContainer();
    const querySpec = {
      query: NotificationQueries.getUnReadNotificationsCounter(),
      parameters: [{ name: '@receiver', value: receiverId }],
    };
    const { resources } = await notificationContainer.items
      .query(querySpec)
      .fetchAll();
    return resources[0];
  }

  static async craeteBulkNotifications(documents) {
    const notificationContainer =
      await NotificationDal.getNotificationContainer();
    const batchSize = 100;
    const batches = [];
    for (let i = 0; i < documents.length; i += batchSize) {
      batches.push(documents.slice(i, i + batchSize));
    }
    await Promise.all(
      batches.map(async (batch) => {
        const operations = batch.map((document) => ({
          operationType: 'Create',
          resourceBody: document,
        }));
        await notificationContainer.items.bulk(operations, {
          continueOnError: true,
        });
      })
    );
    return true;
  }
}

module.exports = NotificationDal;
