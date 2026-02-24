const { CosmosClient, ConnectionMode } = require('@azure/cosmos');
const logger = require('./logger');
const { getSecretFromKeyVault } = require('./keyVaultManager');
const {
  COSMOS_PRIMARY_KEY,
  COSMOS_HOST,
  COSMOS_DB,
} = require('../constant/constants');

let database = null;

async function connectToCosmos() {
  try {
    const endpoint = await getSecretFromKeyVault(COSMOS_HOST);
    const key = await getSecretFromKeyVault(COSMOS_PRIMARY_KEY);
    const databaseId = await getSecretFromKeyVault(COSMOS_DB);
    const connectionPolicy = {
      connectionPolicy: {
        requestTimeout: 30000,
        connectionMode: ConnectionMode.Gateway,
        maxPoolSize: 1000,
        idleConnectionTimeout: 60000,
      },
    };
    const client = new CosmosClient({
      endpoint,
      key,
      ...connectionPolicy,
    });
    return client.database(databaseId);
  } catch (error) {
    logger.error(`Error connecting to Cosmos DB: ${error}`);
    throw error;
  }
}

async function initializeDatabase() {
  if (!database) {
    try {
      database = await connectToCosmos();
      return database;
    } catch (error) {
      logger.error(`Error initializing database: ${error}`);
      throw new Error(`Error initializing database: ${error}`);
    }
  }
  return database;
}

module.exports = { initializeDatabase };
