const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const OrganisationDal = require('../dal/organisation');
const BuyerOrganisationProgramService = require('./buyerOrganisationProgram');
const TaskDal = require('../dal/task');
const OrderService = require('./order');
const UserService = require('./user');
const NotificationUtils = require('../utils/notificationUtils');
const {
  DILIGENCE_EXPIRED_STATUS,
  SYSTEM_GENERATED,
  BUYER_USER_TYPE,
  OUTCOMESX_PROD_URL,
  NODE_ENV,
  FRONT_END_URL,
} = require('../constant/constants');
const ProgramService = require('./program');
const InvitationUtils = require('../utils/invitationUtils');
const ProducerEmailUtils = require('../utils/producerEmailUtils');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');
const OXAdminEmailUtils = require('../utils/oxAdminEmailUtils');

class OrganisationService {
  static async createOrganisation(params) {
    try {
      const org = await OrganisationDal.create(params.organisation);
      params.organisation.id = org.id;
      await TaskDal.createOrganisationTask(params);
      return org;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByIndex(parameter, value) {
    try {
      const organisation = await OrganisationDal.getByIndex(parameter, value);
      if (organisation.length === 0) {
        throw new CustomError(ERROR_CODES.ORGANISATION_NOT_FOUND);
      }
      return organisation[0];
    } catch (error) {
      throw new CustomError(error);
    }
  }

  static async getVerifiedOrganisation(parameter, value) {
    try {
      const organisation = await OrganisationDal.getVerifiedOrganisation(
        parameter,
        value
      );
      if (organisation.length === 0) {
        throw new CustomError(ERROR_CODES.ORGANISATION_NOT_FOUND);
      }
      return organisation[0];
    } catch (error) {
      throw new CustomError(error);
    }
  }

  static async getByName(parameter, value) {
    try {
      const organisation = await OrganisationDal.getByName(parameter, value);
      return organisation;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async saveOrganisationInfo(organisationId, entityType, country) {
    await OrganisationDal.updateByPatch(
      organisationId,
      entityType,
      'entity_type_data'
    );
    const saveCountry = await OrganisationDal.updateByPatch(
      organisationId,
      country,
      'location'
    );
    return saveCountry;
  }

  static async updateOrganisation(params) {
    await OrganisationDal.updateOrganisation(params);
    return true;
  }

  static async renewOrgDiligence(params) {
    const result = await OrganisationDal.renewOrgDiligence(params);
    return result;
  }

  static async getAllApprovedOrganisations() {
    const result = await OrganisationDal.getAllApprovedOrganisations();
    return result;
  }

  static async getAllOrganisationsAndSummary(organisationType) {
    const allOrganisations = await OrganisationDal.getAllOrganisations(
      organisationType,
      null,
      null,
      null,
      null,
      false
    );
    if (organisationType === 'buyer') {
      return {
        numberOfOrganisations: allOrganisations.length,
        averageTransactionSize: await OrderService.averageTransactionSize(),
        averageAnnualSpend:
          await BuyerOrganisationProgramService.getAllBuyerOrganisationsAverageAnnualSpend(
            allOrganisations.length
          ),
      };
    }
    const sellerProgramStatsData =
      await ProgramService.getAnnualOutcomeStatsForSellers();
    return {
      numberOfOrganisations: allOrganisations?.length,
      averageNumberOfOutcomes:
        sellerProgramStatsData?.length > 0 &&
        sellerProgramStatsData[0]?.totalNumberOfOutcomes
          ? sellerProgramStatsData[0]?.totalNumberOfOutcomes /
            allOrganisations.length
          : 0,
      averageValueOfOutcomes:
        sellerProgramStatsData?.length > 0 &&
        sellerProgramStatsData[0]?.totalValueOfOutcomes
          ? sellerProgramStatsData[0]?.totalValueOfOutcomes /
            allOrganisations.length
          : 0,
    };
  }

  static async getFiltersForAllOrganisationsData(organisationType) {
    const allOrganisationFilters = await OrganisationDal.getAllOrganisations(
      organisationType,
      null,
      null,
      null,
      null,
      false
    );
    const {
      latestStatus,
      organisationName,
      entityType,
      entityValue,
      channelPartner,
      latestStatusAdmin,
      approvedByAdmin,
    } = OrganisationService.mapDistinctOrganisationFilterData(
      allOrganisationFilters
    );
    return {
      latestStatus: [...latestStatus],
      organisationName: [...organisationName],
      entityType: [...entityType],
      entityValue: [...entityValue],
      channelPartner: [...channelPartner],
      latestStatusAdmin: [...latestStatusAdmin],
      approvedByAdmin: [...approvedByAdmin],
    };
  }

  static mapDistinctOrganisationFilterData(result) {
    const latestStatus = new Set();
    const organisationName = new Set();
    const entityType = new Set();
    const entityValue = new Set();
    const channelPartner = new Set();
    const latestStatusAdmin = new Set();
    const approvedByAdmin = new Set();

    result?.forEach((organisation) => {
      if (organisation?.latest_status && organisation?.latest_status !== null) {
        latestStatus.add(organisation.latest_status);
      }
      if (organisation?.title && organisation?.title !== null) {
        organisationName.add(organisation.title);
      }
      if (
        organisation?.entity_type_data?.entity_type &&
        organisation?.entity_type_data?.entity_type !== null
      ) {
        entityType.add(organisation.entity_type_data.entity_type);
      }
      if (
        organisation?.entity_type_data?.entity_value &&
        organisation?.entity_type_data?.entity_value !== null
      ) {
        entityValue.add(organisation.entity_type_data.entity_value);
      }
      if (
        organisation?.channel_partner?.name &&
        organisation?.channel_partner?.name !== null
      ) {
        channelPartner.add(organisation.channel_partner.name);
      }
      if (
        organisation?.latest_status_updated_by?.name &&
        organisation?.latest_status_updated_by?.name !== null
      ) {
        latestStatusAdmin.add(organisation.latest_status_updated_by.name);
      }
      if (
        organisation?.approved_by?.name &&
        organisation?.approved_by?.name !== null
      ) {
        approvedByAdmin.add(organisation.approved_by.name);
      }
    });

    return {
      latestStatus,
      organisationName,
      entityType,
      entityValue,
      channelPartner,
      latestStatusAdmin,
      approvedByAdmin,
    };
  }

  static async getAllOrganisationsData(
    searchKey,
    organisationType,
    filters,
    token,
    pageSize
  ) {
    const result = await OrganisationDal.getAllOrganisations(
      organisationType,
      searchKey,
      filters,
      token,
      pageSize,
      true
    );
    return {
      allOrganisations: result?.items,
      continuationToken: result?.continuationToken,
    };
  }

  static async softDeleteOrganisation(organisationId) {
    try {
      const result =
        await OrganisationDal.softDeleteOrganisation(organisationId);
      return result;
    } catch (err) {
      throw new CustomError(ERROR_CODES.ORGANISATION_NOT_FOUND);
    }
  }

  static async getOrganisationUsersAndSendNotifications(
    expiredOrganisationsArray
  ) {
    const url = await OrganisationService.fetchUrl();
    expiredOrganisationsArray.forEach(async (org) => {
      const users = await UserService.retrieveOrganizationUsers(org.id);
      const userIds = users?.map((user) => user.id);
      const userEmails = users?.map((user) => user.email);
      const oxAdmins = await UserService.getOxAdmins();
      if (org.type === BUYER_USER_TYPE) {
        NotificationUtils.buyerOrganisationDiligenceExpired(userIds, org.logo);
        InvitationUtils.buyerOrgDiligenceExpireEmail(userEmails, url);
        OXAdminEmailUtils.sendOxAdminBuyerOrganisationExpirationEmail(
          OXAdminEmailUtils.compileEmails(oxAdmins),
          url,
          org.title
        );
      } else {
        ProducerEmailUtils.sendProducerOutcomesExpiredEmail(userEmails, url);
        OXAdminEmailUtils.sendOxAdminProducerOrganisationExpirationEmail(
          OXAdminEmailUtils.compileEmails(oxAdmins),
          url,
          org.title
        );
      }
    });
  }

  static async fetchUrl() {
    const env = await getSecretFromKeyVault(NODE_ENV);
    let url;
    if (env !== 'prod') {
      url = await getSecretFromKeyVault(FRONT_END_URL);
    } else {
      url = await getSecretFromKeyVault(OUTCOMESX_PROD_URL);
    }
    return url;
  }

  static async sendOrganisationExpiredNotification() {
    const expiredOrganisationsArray =
      await OrganisationDal.getAllDiligenceExpiredOrganisations();
    if (
      OrganisationService.expiredOrganisationsExists(expiredOrganisationsArray)
    ) {
      return;
    }
    await OrganisationService.getOrganisationUsersAndSendNotifications(
      expiredOrganisationsArray
    );
  }

  static async checkAndUpdateOrganisationsExpiry() {
    try {
      const expiredOrganisationsArray =
        await OrganisationDal.getAllExpiredOrganisations();
      if (
        OrganisationService.expiredOrganisationsExists(
          expiredOrganisationsArray
        )
      ) {
        return;
      }
      await OrganisationService.prepareAndUpdateDataInBatches(
        expiredOrganisationsArray
      );
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_EXPIRING_ORGANISTION);
    }
  }

  static async prepareAndUpdateDataInBatches(expiredOrganisationsArray) {
    const batchSize = 100;
    let currentIndex = 0;

    const updateBatch = async (startIndex, endIndex) => {
      const expiredOrganisationsPayload =
        OrganisationService.prepareExpiredOrgansationsPayload(
          expiredOrganisationsArray,
          startIndex,
          endIndex
        );
      await OrganisationService.updateAllExpiredOrganisations(
        expiredOrganisationsPayload
      );
    };

    const processBatch = async () => {
      /* eslint-disable no-await-in-loop */
      while (currentIndex < expiredOrganisationsArray.length) {
        const endIndex = Math.min(
          currentIndex + batchSize,
          expiredOrganisationsArray.length
        );
        await updateBatch(currentIndex, endIndex);
        currentIndex = endIndex;
      }
      /* eslint-enable no-await-in-loop */
    };

    await processBatch();
  }

  static expiredOrganisationsExists(expiredOrganisationsArray) {
    return expiredOrganisationsArray.length === 0;
  }

  static async updateAllExpiredOrganisations(expiredOrganisationsArray) {
    await OrganisationDal.updateAllExpiredOrganisations(
      expiredOrganisationsArray
    );
  }

  static prepareExpiredOrgansationsPayload(
    expiredOrganisationsArray,
    startIndex,
    endIndex
  ) {
    const operationInput = expiredOrganisationsArray
      .slice(startIndex, endIndex)
      .map((expiredOrganisation) => ({
        id: expiredOrganisation.id,
        operationType: 'Replace',
        resourceBody: {
          ...expiredOrganisation,
          latest_status: DILIGENCE_EXPIRED_STATUS,
          latest_status_updated_by: {
            id: null,
            name: SYSTEM_GENERATED,
            email: null,
          },
          status_history: [
            ...expiredOrganisation.status_history,
            {
              status: DILIGENCE_EXPIRED_STATUS,
              updated_at: new Date(),
              updated_by: {
                id: null,
                name: SYSTEM_GENERATED,
                email: null,
              },
            },
          ],
          latest_status_date: new Date(),
        },
      }));

    return operationInput;
  }

  static prepareDiligenceExpiredOrgansationsPayload(
    expiredOrganisationsArray,
    startIndex,
    endIndex
  ) {
    const operationInput = expiredOrganisationsArray
      .slice(startIndex, endIndex)
      .map((expiredOrganisation) => ({
        id: expiredOrganisation.id,
        operationType: 'Replace',
        resourceBody: {
          ...expiredOrganisation,
          diligence_expired_notification_sent: true,
        },
      }));

    return operationInput;
  }

  static async updateOrganisationStatus(params) {
    await OrganisationDal.updateOrganisationStatus(params);
    return true;
  }

  static async updateOrganisationAssignee(params) {
    await OrganisationDal.updateOrganisationAssignee(params);
    return true;
  }

  static async prepareAndUpdateDiligenceExpiryDataInBatches(
    expiredOrganisationsArray
  ) {
    const batchSize = 100;
    let currentIndex = 0;

    const updateBatch = async (startIndex, endIndex) => {
      const expiredOrganisationsPayload =
        OrganisationService.prepareDiligenceExpiredOrgansationsPayload(
          expiredOrganisationsArray,
          startIndex,
          endIndex
        );
      await OrganisationService.updateAllExpiredOrganisations(
        expiredOrganisationsPayload
      );
    };

    const processBatch = async () => {
      /* eslint-disable no-await-in-loop */
      while (currentIndex < expiredOrganisationsArray.length) {
        const endIndex = Math.min(
          currentIndex + batchSize,
          expiredOrganisationsArray.length
        );
        await updateBatch(currentIndex, endIndex);
        currentIndex = endIndex;
      }
      /* eslint-enable no-await-in-loop */
    };

    await processBatch();
  }

  static async handleExpiringOrganisationNotification(
    expiredOrganisationsArray
  ) {
    const url = UserService.fetchUrl();
    expiredOrganisationsArray.forEach(async (org) => {
      const users = await UserService.retrieveOrganizationUsers(org.id);
      const userIds = users?.map((user) => user.id);
      const userEmails = users?.map((user) => user.email);
      const oxAdmins = await UserService.getOxAdmins();
      if (org.type === BUYER_USER_TYPE) {
        NotificationUtils.buyerOrganisationDiligenceExpiredEightWeeks(
          userIds,
          org.logo
        );
        OXAdminEmailUtils.sendOxAdminBuyerOrganisationExpiringEightWeeksEmail(
          OXAdminEmailUtils.compileEmails(oxAdmins),
          url,
          org.title
        );
        InvitationUtils.orgDiligenceExpireEightWeeksEmail(userEmails, url);
      } else {
        ProducerEmailUtils.sendProducerOrganisationExpiredEightWeeksEmails(
          userEmails,
          url
        );
        OXAdminEmailUtils.sendOxAdminProducerOrganisationExpiringEightWeeksEmail(
          OXAdminEmailUtils.compileEmails(oxAdmins),
          url,
          org.title
        );
      }
    });
  }

  static async sendOrganisationExpiredNotificationEightWeeks() {
    const expiredOrganisationsArray =
      await OrganisationDal.getAllOrganisationsExpiringInEightWeeks();
    if (
      OrganisationService.expiredOrganisationsExists(expiredOrganisationsArray)
    ) {
      return;
    }
    await OrganisationService.handleExpiringOrganisationNotification(
      expiredOrganisationsArray
    );
    await OrganisationService.prepareAndUpdateDiligenceExpiryDataInBatches(
      expiredOrganisationsArray
    );
  }

  static async updateSellerOrganisation(id, params) {
    await OrganisationDal.updateSellerOrganisation(id, {
      title: params?.title,
      website: params?.website,
      footprint: params?.footprint,
      entity_type: params?.entityType,
    });
    return true;
  }

  static async updateByPatch(id, data, keyToUpdate) {
    return OrganisationDal.updateByPatch(id, data, keyToUpdate);
  }

  static async updateSellerOrganisationStatusAndHistory(params) {
    await OrganisationDal.updateSellerOrganisationStatusAndHistory(params);
    return true;
  }

  static async viewProducerDetailsForSellerOutcomeManagement(params) {
    const result =
      await OrganisationDal.viewProducerDetailsForSellerOutcomeManagement(
        params
      );
    return result;
  }

  static async updateById(id, indexes) {
    const doc = await OrganisationDal.updateById(id, indexes);
    if (!doc) throw new CustomError(ERROR_CODES.NOT_FOUND);
    return doc;
  }
}
module.exports = OrganisationService;
