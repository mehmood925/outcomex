const { initializeDatabase } = require('../common/cosmos');
const containers = require('../constant/containers');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');

class DefaultDataDal {
  static async getDefaultDataContainer() {
    const db = await initializeDatabase();
    const defaultDataContainer = db.container(containers.DEFAULT_DATA);
    return defaultDataContainer;
  }

  static async fetchAllDefaultData() {
    const defaultDataContainer = await DefaultDataDal.getDefaultDataContainer();
    const { resources: defaultDataDocument } = await defaultDataContainer.items
      .readAll()
      .fetchAll();
    return defaultDataDocument;
  }

  static async listDefaultData() {
    try {
      const defaultDataContainer =
        await DefaultDataDal.getDefaultDataContainer();

      const query = `SELECT * FROM c WHERE c.key IN ('impactAreaInfo',
        'beneficiaryInfo',
        'countries')`;

      const { resources } = await defaultDataContainer.items
        .query(query)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getCountriesAndEntityTypes() {
    const defaultDataContainer = await DefaultDataDal.getDefaultDataContainer();
    const query = `SELECT * FROM c WHERE c.key IN ("countries","entityType")`;
    const { resources } = await defaultDataContainer.items
      .query(query)
      .fetchAll();
    return resources;
  }
}

module.exports = DefaultDataDal;
