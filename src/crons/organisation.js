const cron = require('node-cron');
const OrganisationService = require('../service/organisation');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');

class CosmosDBJob {
  // eslint-disable-next-line class-methods-use-this
  async checkAndUpdateExpiredOrganisations() {
    // SET to 12:00:00 AM => '0 0 * * *'
    cron.schedule('0 0 * * *', async () => {
      try {
        await OrganisationService.checkAndUpdateOrganisationsExpiry();
        await OrganisationService.sendOrganisationExpiredNotification();
        await OrganisationService.sendOrganisationExpiredNotificationEightWeeks();
      } catch (error) {
        throw new CustomError(ERROR_CODES.ERROR_EXPIRING_ORGANISTION);
      }
    });
  }
}

module.exports = CosmosDBJob;
