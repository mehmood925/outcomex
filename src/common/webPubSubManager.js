const { WebPubSubServiceClient } = require('@azure/web-pubsub');
const { getSecretFromKeyVault } = require('./keyVaultManager');
const logger = require('./logger');
const {
  HUB_NAME,
  PUB_SUB_CONNECTION_STRING,
} = require('../constant/constants');

class WebPubSubManager {
  static async getClientToken(userId) {
    try {
      const connectionString = await getSecretFromKeyVault(
        PUB_SUB_CONNECTION_STRING
      );
      const hubName = await getSecretFromKeyVault(HUB_NAME);
      const serviceClient = new WebPubSubServiceClient(
        connectionString,
        hubName
      );
      const credentials = await serviceClient.getClientAccessToken({ userId });
      return { token: credentials.token, url: credentials.url };
    } catch (error) {
      logger.error(`Error getting auth token from pubsub: ${error}`);
      return error;
    }
  }

  static async publishMessage(userId, message) {
    try {
      const connectionString = await getSecretFromKeyVault(
        PUB_SUB_CONNECTION_STRING
      );
      const hubName = await getSecretFromKeyVault(HUB_NAME);
      const serviceClient = new WebPubSubServiceClient(
        connectionString,
        hubName
      );
      await serviceClient.sendToUser(userId, message);
      return true;
    } catch (error) {
      logger.error(`Error publishing message: ${error}`);
      return error;
    }
  }
}

module.exports = WebPubSubManager;
