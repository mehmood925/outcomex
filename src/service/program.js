const ProgramDal = require('../dal/program');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const OXAdminEmailUtils = require('../utils/oxAdminEmailUtils');
const UserService = require('./user');
const ProducerEmailUtils = require('../utils/producerEmailUtils');

class ProgramService {
  static async getSellerProgramsById(programIds, sellerOrganisationId) {
    const allPrograms = await ProgramDal.getSellerProgramsById(
      programIds,
      sellerOrganisationId
    );
    return allPrograms;
  }

  static async getAnnualOutcomeStatsForSellers() {
    const programStatsData =
      await ProgramDal.getAnnualTotalNumberOfOutcomesAndTotalValueOfOutcomes();
    return programStatsData;
  }

  static async getAllProgramsFilters() {
    const programs = await ProgramDal.allFiltersAllProgramsAdmin();
    const { status, programName, producerName, programType } =
      ProgramService.mapDistinctProgramsFilterData(programs);
    return {
      programName: [...programName],
      status: [...status],
      producerName: [...producerName],
      programType: [...programType],
    };
  }

  static async getAllPreferredPrograms(
    organisationPreferences,
    pageSize,
    token,
    filters
  ) {
    return ProgramDal.getAllPreferredPrograms(
      organisationPreferences,
      pageSize,
      token,
      filters
    );
  }

  static mapDistinctProgramsFilterData(programs) {
    const status = new Set();
    const programName = new Set();
    const producerName = new Set();
    const programType = new Set();

    programs?.forEach((program) => {
      if (program?.status && program?.status !== null) {
        status.add(program.status);
      }
      if (program?.title && program?.title !== null) {
        programName.add(program.title);
      }
      if (program?.name && program?.name !== null) {
        producerName.add(program.name);
      }
      if (program?.program_type && program?.program_type !== null) {
        programType.add(program.program_type);
      }
    });

    return { status, programName, producerName, programType };
  }

  static async searchOrFilterOrGetAllProgramsAdmin(
    searchKey,
    pageSize,
    pageNumber,
    filters
  ) {
    return ProgramDal.searchOrFilterOrGetAllProgramsAdmin(
      searchKey,
      pageSize,
      pageNumber,
      filters
    );
  }

  static async allSimilarProgramsSeller(
    pageSize,
    continuationToken,
    sellerOrganisationId
  ) {
    const { countries } =
      await ProgramService.filtersForAllProgramsSeller(sellerOrganisationId);
    const result = await ProgramDal.getAllSimilarPrograms(
      pageSize,
      continuationToken,
      {
        country: [...countries],
      },
      sellerOrganisationId
    );
    return result;
  }

  static async searchOrFilterOrGetAllOutcomesSeller(
    searchKey,
    pageSize,
    continuationToken,
    filters,
    sellerOrganisationId
  ) {
    return ProgramDal.searchOrFilterOrGetAllOutcomesSeller(
      searchKey,
      pageSize,
      continuationToken,
      filters,
      sellerOrganisationId
    );
  }

  static async searchOrFilterOrGetAllProgramsSeller(
    searchKey,
    pageSize,
    continuationToken,
    filters,
    sellerOrganisationId
  ) {
    return ProgramDal.searchOrFilterOrGetAllProgramsSeller(
      searchKey,
      pageSize,
      continuationToken,
      filters,
      sellerOrganisationId
    );
  }

  static async getAllPrograms(channelPartnerPref, pageSize, token, filters) {
    return ProgramDal.getAllPrograms(
      channelPartnerPref,
      pageSize,
      token,
      filters
    );
  }

  static async getSingleProgram(params) {
    return ProgramDal.getSingleProgram(params);
  }

  static async filtersForAllOutcomesSeller(organisationId) {
    const programs = await ProgramDal.getOutcomesFiltersSeller(organisationId);
    const { outcomes, cpo } =
      ProgramService.mapDistinctSellerOutcomesFilterData(programs);
    return {
      outcomes: [...outcomes],
      cpo: [...cpo],
    };
  }

  static mapDistinctSellerOutcomesFilterData(programs) {
    const outcomes = new Set();
    const cpo = new Set();

    programs?.forEach((program) => {
      if (
        program?.program_primary_outcome_name &&
        program?.program_primary_outcome_name !== null
      ) {
        outcomes.add(program.program_primary_outcome_name);
      }
      if (
        program?.secondary_outcome_name &&
        program?.secondary_outcome_name !== null
      ) {
        outcomes.add(program.secondary_outcome_name);
      }
      if (program?.program_cpo && program?.program_cpo !== null) {
        cpo.add(program.program_cpo);
      }
    });

    return { outcomes, cpo };
  }

  static async filtersForAllProgramsSeller(organisationId) {
    const programs =
      await ProgramDal.getMarketplaceFiltersSeller(organisationId);
    const { countries, impactAreas, subImpactAreas, outcomes } =
      ProgramService.mapDistinctSellerProgramsFilterData(programs);
    return {
      countries: [...countries],
      impactAreas: [...impactAreas],
      subImpactAreas: [...subImpactAreas],
      outcomes: [...outcomes],
    };
  }

  static mapDistinctSellerProgramsFilterData(programs) {
    const countries = new Set();
    const impactAreas = new Set();
    const subImpactAreas = new Set();
    const outcomes = new Set();

    programs?.forEach((program) => {
      if (program?.country && program?.country !== null) {
        countries.add(program.country);
      }
      if (
        program?.program_primary_impact_area &&
        program?.program_primary_impact_area !== null
      ) {
        impactAreas.add(program.program_primary_impact_area);
      }
      if (
        program?.secondary_impact_area_names &&
        program?.secondary_impact_area_names.length > 0
      ) {
        program.secondary_impact_area_names.forEach((impactArea) =>
          impactAreas.add(impactArea)
        );
      }
      if (
        program?.program_primary_outcome_name &&
        program?.program_primary_outcome_name !== null
      ) {
        outcomes.add(program.program_primary_outcome_name);
      }
      if (
        program?.secondary_outcome_name &&
        program?.secondary_outcome_name !== null
      ) {
        outcomes.add(program.secondary_outcome_name);
      }
      if (
        program?.program_primary_focus_area &&
        program?.program_primary_focus_area !== null
      ) {
        subImpactAreas.add(program.program_primary_focus_area);
      }
      if (
        program?.secondary_focus_area_names &&
        program?.secondary_focus_area_names.length > 0
      ) {
        program.secondary_focus_area_names.forEach((focusArea) =>
          subImpactAreas.add(focusArea)
        );
      }
    });

    return { countries, impactAreas, subImpactAreas, outcomes };
  }

  static async filtersForAllPrograms(channelPartnerPref, filters) {
    return ProgramDal.getMarketplaceFilters(channelPartnerPref, filters);
  }

  static async searchAllPrograms(channelPartnerPref, pageSize, token, key) {
    return ProgramDal.searchPrograms(channelPartnerPref, pageSize, token, key);
  }

  static async listOrganisationPrograms(params) {
    return ProgramDal.listOrganisationPrograms(params);
  }

  static programFiltersResponse(result) {
    return {
      countries: ProgramService.extractCountries(result),
      impact_areas: ProgramService.extractImpactAreas(result),
      focus_areas: ProgramService.extractFocusAreas(result),
      outcome_areas: ProgramService.extractOutcomeAreas(result),
      organisations: ProgramService.extractOrganisations(result),
      beneficiary_type: ProgramService.extractBeneficiaryTypes(result),
      programs: ProgramService.extractProgramsData(result),
    };
  }

  static extractCountries(result) {
    const countriesSet = new Set();
    result.resources.forEach((eachItem) => {
      eachItem.location.forEach((countryObject) => {
        countriesSet.add(countryObject.country);
      });
    });
    return Array.from(countriesSet);
  }

  static extractImpactAreas(result) {
    let impactAreasSet = new Set();
    result.resources.forEach((eachItem) => {
      impactAreasSet.add(eachItem.program_primary_impact_area);
      const secondayImpactAreasSet = new Set(
        eachItem.secondary_impact_area_names
      );
      impactAreasSet = new Set([...secondayImpactAreasSet, ...impactAreasSet]);
    });
    return Array.from(impactAreasSet);
  }

  static extractFocusAreas(result) {
    let focusAreasSet = new Set();
    result.resources.forEach((eachItem) => {
      focusAreasSet.add(eachItem.program_primary_focus_area);
      const secondayFocusAreasSet = new Set(
        eachItem.secondary_focus_area_names
      );
      focusAreasSet = new Set([...secondayFocusAreasSet, ...focusAreasSet]);
    });
    return Array.from(focusAreasSet);
  }

  static extractOutcomeAreas(result) {
    const outcomeAreasSet = new Set();
    result.resources.forEach((eachItem) => {
      outcomeAreasSet.add(
        eachItem.primary_outcome_info.program_primary_outcome_name
      );
      eachItem.secondary_outcome_info.forEach((eachSecondaryOutcome) => {
        outcomeAreasSet.add(eachSecondaryOutcome.secondary_outcome_name);
      });
    });
    return Array.from(outcomeAreasSet);
  }

  static extractBeneficiaryTypes(result) {
    const beneficiariesSet = new Set();
    result.resources.forEach((eachItem) => {
      beneficiariesSet.add(eachItem.beneficiary_type);
    });
    return Array.from(beneficiariesSet);
  }

  static extractOrganisations(result) {
    const organisationsSet = new Set();
    result.resources.forEach((eachItem) => {
      organisationsSet.add(eachItem.organisation.title);
    });
    return Array.from(organisationsSet);
  }

  static extractProgramsData(result) {
    const programsSet = new Set();
    result.resources.forEach((eachItem) => {
      programsSet.add(eachItem.title);
    });
    return Array.from(programsSet);
  }

  static async getAllProgramsForSeeder() {
    const response = await ProgramDal.fetchAllPrograms();
    if (response) {
      return response;
    }
    throw new CustomError(ERROR_CODES.NOT_FOUND);
  }

  static async validateProgramIds(programIds) {
    const response = await ProgramDal.validateProgramIds(programIds);
    if (response.length !== programIds.length) {
      return null;
    }
    return response;
  }

  static async getOrganisationPrograms(orgId) {
    return ProgramDal.getOrganisationPrograms(orgId);
  }

  static async getByIndex(key, value) {
    const doc = await ProgramDal.getByIndex(key, value);
    if (!doc) throw new CustomError(ERROR_CODES.NOT_FOUND);
    return doc;
  }

  static async getWholeByIndex(key, value) {
    const doc = await ProgramDal.getWholeByIndex(key, value);
    if (!doc) throw new CustomError(ERROR_CODES.NOT_FOUND);
    return doc;
  }

  static async updateById(id, indexes) {
    const doc = await ProgramDal.updateById(id, indexes);
    if (!doc) throw new CustomError(ERROR_CODES.NOT_FOUND);
    return doc;
  }

  static async assignOutcomeToSeller({ outcomeId, sellerOrg }) {
    const pgm = await ProgramDal.getWholeByIndex('id', outcomeId);
    if (!pgm) throw new CustomError(ERROR_CODES.NOT_FOUND);
    const doc = await ProgramDal.updateById(outcomeId, [
      {
        op: 'set',
        path: `/organisation`,
        value: sellerOrg,
      },
    ]);
    return doc;
  }

  static async listMatchingAndUnassociatedOutcomes(params) {
    return ProgramDal.listMatchingAndUnassociatedOutcomes(params);
  }

  static async listSellerOrgOutcomes(params) {
    return ProgramDal.listSellerOrgOutcomes(params);
  }

  static async getSellerAllOutcomes(sellerOrganisationId) {
    return ProgramDal.getSellerAllOutcomes(sellerOrganisationId);
  }

  static prepareExpiredProgramsPayload(
    expiredProgramsArray,
    startIndex,
    endIndex
  ) {
    const operationInput = expiredProgramsArray
      .slice(startIndex, endIndex)
      .map((expiredProgram) => ({
        id: expiredProgram.id,
        operationType: 'Replace',
        resourceBody: {
          ...expiredProgram,
          updated_at: new Date(),
          status: 'expired',
        },
      }));

    return operationInput;
  }

  static prepareExpiringProgramsPayload(
    expiredProgramsArray,
    startIndex,
    endIndex
  ) {
    const operationInput = expiredProgramsArray
      .slice(startIndex, endIndex)
      .map((expiredProgram) => ({
        id: expiredProgram.id,
        operationType: 'Replace',
        resourceBody: {
          ...expiredProgram,
          updated_at: new Date(),
          outcomes_expired_notification_sent: true,
        },
      }));

    return operationInput;
  }

  static async updateAllExpiredPrograms(expiredProgramsArray) {
    await ProgramDal.updateAllExpiredPrograms(expiredProgramsArray);
  }

  static async prepareAndNotifyAndUpdateDataInBatches(expiredProgramsArray) {
    const url = await OXAdminEmailUtils.fetchUrl();
    await ProgramService.sendEmailToProducerForExpiredPrograms(
      expiredProgramsArray,
      url
    );

    const batchSize = 100;
    let currentIndex = 0;
    const updateBatch = async (startIndex, endIndex) => {
      const expiredProgramsPayload =
        ProgramService.prepareExpiredProgramsPayload(
          expiredProgramsArray,
          startIndex,
          endIndex
        );
      await ProgramService.updateAllExpiredPrograms(expiredProgramsPayload);
    };

    const processBatch = async () => {
      /* eslint-disable no-await-in-loop */
      while (currentIndex < expiredProgramsArray.length) {
        const endIndex = Math.min(
          currentIndex + batchSize,
          expiredProgramsArray.length
        );
        await updateBatch(currentIndex, endIndex);
        currentIndex = endIndex;
      }
      /* eslint-enable no-await-in-loop */
    };

    await processBatch();
  }

  static async sendEmailToProducerForExpiredPrograms(
    expiredProgramsArray,
    url
  ) {
    expiredProgramsArray.forEach(async (program) => {
      if (program?.organisation) {
        const sellers = await UserService.getSellerOrganisationUsers(
          program.organisation.id
        );
        if (sellers.length > 0) {
          ProducerEmailUtils.sendProducerOutcomesExpiredEmail(
            OXAdminEmailUtils.compileEmails(sellers),
            url,
            program.id
          );
        }
      }
    });
  }

  static async sendEmailToProducerForExpiringPrograms(
    expiringProgramsArray,
    url
  ) {
    expiringProgramsArray.forEach(async (program) => {
      if (program?.organisation) {
        const sellers = await UserService.getSellerOrganisationUsers(
          program?.organisation?.id
        );
        if (sellers.length > 0) {
          ProducerEmailUtils.sendProducerOutcomesExpiredEightWeeksEmail(
            OXAdminEmailUtils.compileEmails(sellers),
            url,
            program.id
          );
        }
      }
    });
  }

  static async sendEmailToOxAdminForExpiringPrograms(
    expiringProgramsArray,
    url
  ) {
    const oxAdmins = await UserService.getOxAdmins();
    expiringProgramsArray.forEach((program) => {
      OXAdminEmailUtils.sendOxAdminProducerOrganisationOutcomesExpirationEmail(
        OXAdminEmailUtils.compileEmails(oxAdmins),
        url,
        program.title
      );
    });
  }

  static expiredProgramsExists(expiredProgramsArray) {
    return expiredProgramsArray.length === 0;
  }

  static async prepareAndNotifyAndUpdateDataInBatchesExpiringOutcomes(
    expiringProgramsArray
  ) {
    const url = await OXAdminEmailUtils.fetchUrl();
    await ProgramService.sendEmailToOxAdminForExpiringPrograms(
      expiringProgramsArray,
      url
    );
    await ProgramService.sendEmailToProducerForExpiringPrograms(
      expiringProgramsArray,
      url
    );
    const batchSize = 100;
    let currentIndex = 0;
    const updateBatch = async (startIndex, endIndex) => {
      const expiringProgramsPayload =
        ProgramService.prepareExpiringProgramsPayload(
          expiringProgramsArray,
          startIndex,
          endIndex
        );
      await ProgramService.updateAllExpiredPrograms(expiringProgramsPayload);
    };

    const processBatch = async () => {
      /* eslint-disable no-await-in-loop */
      while (currentIndex < expiringProgramsArray.length) {
        const endIndex = Math.min(
          currentIndex + batchSize,
          expiringProgramsArray.length
        );
        await updateBatch(currentIndex, endIndex);
        currentIndex = endIndex;
      }
      /* eslint-enable no-await-in-loop */
    };

    await processBatch();
  }

  static async checkAndUpdateOutcomesExpiry() {
    try {
      const expiredProgramsArray = await ProgramDal.getAllExpiredPrograms();
      const expiringProgramsArray =
        await ProgramDal.getAllOutcomesExpiringInEightWeeks();
      if (ProgramService.expiredProgramsExists(expiredProgramsArray)) {
        return;
      }
      if (ProgramService.expiredProgramsExists(expiringProgramsArray)) {
        return;
      }
      await ProgramService.prepareAndNotifyAndUpdateDataInBatches(
        expiredProgramsArray
      );
      await ProgramService.prepareAndNotifyAndUpdateDataInBatchesExpiringOutcomes(
        expiringProgramsArray
      );
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_EXPIRING_ORGANISTION);
    }
  }
}
module.exports = ProgramService;
