const { responseHandler } = require('../utils/response');
const SUCCESS_CODES = require('../constant/successMessage');
const OnboardingService = require('../service/onboarding');
const OrganisationController = require('./organisation');
const { getFootprint } = require('../data/text/organisationFootprint');
const DefaultDataController = require('./defaultData');
const { DefaultDataUtils } = require('../utils/defaultDataUtils');
const {
  COUNTRIES_KEY,
  BENEFICIARY_INFO_KEY,
  ENTITY_TYPE_DATA_KEY,
  IMPACT_AREA_INFO_KEY,
} = require('../constant/constants');
const DefaultDataService = require('../service/defaultData');

class OnboardingController {
  static async savePerferenceLocation(req, res, next) {
    try {
      const organisation = await OrganisationController.findOrganisationById(
        req.body.organisationId
      );
      const defaultData =
        await DefaultDataController.getCountriesAndEntityTypes();
      DefaultDataUtils.checkCountriesExist(
        DefaultDataUtils.getDataByKey(defaultData, COUNTRIES_KEY),
        req.body.preferred_location
      );
      await OnboardingService.savePerferenceLocation(
        req.body.preferred_location,
        organisation?.id
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async saveAdditionalPerferences(req, res, next) {
    try {
      const organisation = await OrganisationController.findOrganisationById(
        req.body.organisationId
      );
      await OnboardingService.saveAdditionalPerferences(
        req.body.additionalPreferences,
        organisation.id
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async saveBeneficiaryClassifications(req, res, next) {
    try {
      const organisation = await OrganisationController.findOrganisationById(
        req.body.organisationId
      );
      const defaultData = await DefaultDataService.getAllDefaultData();
      DefaultDataUtils.checkBeneficiaryDataExists(
        DefaultDataUtils.getDataByKey(defaultData, BENEFICIARY_INFO_KEY),
        req.body.beneficiary_info.type,
        req.body.beneficiary_info.classification
      );
      await OnboardingService.saveBeneficiaryClassifications(
        req.body.beneficiary_info,
        organisation.id
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async updateImpactStrategy(req, res, next) {
    try {
      await OrganisationController.findOrganisationById(
        req.body.organisationId
      );
      const defaultData = await DefaultDataService.getAllDefaultData();
      DefaultDataUtils.checkDefaultData(
        defaultData,
        req.body.beneficiary_info,
        req.body.preferred_location,
        req.body.impact_area_info
      );
      await OnboardingService.updateImpactStrategy(req.body);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: true,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async updateOnboardingStatus(req, res, next) {
    try {
      await OrganisationController.findOrganisationById(
        req.body.organisationId
      );
      const result = await OnboardingService.updateOnboardingStatus(req.body);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async saveFocusArea(req, res, next) {
    try {
      await OrganisationController.findOrganisationById(
        req.body.organisationId
      );
      const defaultData = await DefaultDataService.getAllDefaultData();
      DefaultDataUtils.checkImpactAreaExistence(
        DefaultDataUtils.getDataByKey(defaultData, IMPACT_AREA_INFO_KEY),
        req.body.impact_area_info
      );
      await OnboardingService.saveFocusArea(
        req.body.organisationId,
        req.body.impact_area_info
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async saveProfileInfo(req, res, next) {
    try {
      const organisationId = req.headers.loggedUser.organisation.id;
      await OrganisationController.findOrganisationById(organisationId);
      const defaultData =
        await DefaultDataController.getCountriesAndEntityTypes();
      DefaultDataUtils.checkEntityTypeExists(
        DefaultDataUtils.getDataByKey(defaultData, ENTITY_TYPE_DATA_KEY),
        req.body.entityType
      );
      await OnboardingService.saveProfileInfo({
        id: organisationId,
        ...req.body,
      });
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async getFootprint(req, res, next) {
    try {
      const result = getFootprint();
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }
}

module.exports = OnboardingController;
