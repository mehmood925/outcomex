const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const { initializeDatabase } = require('../common/cosmos');
const containers = require('../constant/containers');

class DefaultDataDal {
  static async getDefaultDataContainer() {
    const db = await initializeDatabase();
    const defaultDataContainer = db.container(containers.DEFAULT_DATA);
    return defaultDataContainer;
  }

  static async getById(documentId) {
    try {
      const defaultDataContainer =
        await DefaultDataDal.getDefaultDataContainer();
      const { resource: document } = await defaultDataContainer
        .item(documentId)
        .read();
      return document;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByIndex(parameter, value) {
    try {
      const defaultDataContainer =
        await DefaultDataDal.getDefaultDataContainer();
      const querySpec = {
        query: `SELECT * FROM c WHERE c.${parameter} = @key`,
        parameters: [{ name: '@key', value }],
      };
      const { resources } = await defaultDataContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }
}
module.exports = DefaultDataDal;
