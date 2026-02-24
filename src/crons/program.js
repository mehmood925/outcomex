const cron = require('node-cron');
const ProgramService = require('../service/program');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');

class OutcomesDbCronJob {
  // eslint-disable-next-line class-methods-use-this
  async checkAndUpdateExpiredOutcomes() {
    // SET to 12:00:00 AM => '0 0 * * *'
    cron.schedule('0 0 * * *', async () => {
      try {
        await ProgramService.checkAndUpdateOutcomesExpiry();
      } catch (error) {
        throw new CustomError(ERROR_CODES.ERROR_EXPIRING_OUTCOMES);
      }
    });
  }
}

module.exports = OutcomesDbCronJob;
