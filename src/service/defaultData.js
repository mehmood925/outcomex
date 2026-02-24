const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const DefaultDataDal = require('../dal/defaultData');

class DefaultDataService {
  static async getAllDefaultData() {
    const response = await DefaultDataDal.fetchAllDefaultData();
    if (response) {
      return response;
    }
    throw new CustomError(ERROR_CODES.NOT_FOUND);
  }

  static async listDefaultData() {
    try {
      return await DefaultDataDal.listDefaultData();
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getCountriesAndEntityTypes() {
    const result = await DefaultDataDal.getCountriesAndEntityTypes();
    return result;
  }
}
module.exports = DefaultDataService;
