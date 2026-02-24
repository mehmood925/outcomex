// const CustomError = require('../utils/error.js');
// const ERROR_CODES = require('../constant/errorMessages');
const OutcomeDal = require('../dal/outcome');

class OutcomeService {
  static async getAllOutcomes() {
    return OutcomeDal.getAllOutcomes();
  }
}

module.exports = OutcomeService;
