const SUCCESS_CODES = require('../constant/successMessage');
const DefaultDataService = require('../service/defaultData');
const { responseHandler } = require('../utils/response');

class DefaultDataController {
  static async listDefaultData(req, res, next) {
    try {
      const result = await DefaultDataService.listDefaultData();
      DefaultDataController.mergeSubclassifications(result);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static mergeSubclassifications(result) {
    result.forEach((obj) => {
      if (obj.key === 'beneficiaryInfo') {
        const mergedData = {};

        obj.data.forEach((item) => {
          if (item.type in mergedData) {
            mergedData[item.type].sub_classifications.push(
              ...item.sub_classifications
            );
          } else {
            mergedData[item.type] = item;
          }
        });
        obj.data = Object.values(mergedData);
      }
    });
  }

  static async getCountriesAndEntityTypes() {
    const result = await DefaultDataService.getCountriesAndEntityTypes();
    return result;
  }
}
module.exports = DefaultDataController;
