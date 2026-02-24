const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const OrganisationDal = require('./organisation');

class OnboardingDal {
  static async updatePreferredLocation(preferredLocation, organisationId) {
    try {
      const updatedDoc = await OrganisationDal.updateByPatch(
        organisationId,
        preferredLocation,
        'preferred_location'
      );
      return updatedDoc;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async updateAdditionalPerferences(
    additionalPerferences,
    organisationId
  ) {
    try {
      const updatedDoc = await OrganisationDal.updateByPatch(
        organisationId,
        additionalPerferences,
        'additional_preference'
      );
      return updatedDoc;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async updateBeneficiaryInfo(typeSubclassifications, organisationId) {
    try {
      const updatedDoc = await OrganisationDal.updateByPatch(
        organisationId,
        typeSubclassifications,
        'beneficiary_info'
      );
      return updatedDoc;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static updateField(path, value, updatedOperations) {
    updatedOperations.push({
      op: 'set',
      path,
      value,
    });
  }

  static updateAllOperations(data, updatedOperations) {
    OnboardingDal.updateField(
      '/impact_area_info',
      data.impact_area_info,
      updatedOperations
    );
    OnboardingDal.updateField(
      '/additional_preference',
      data.additional_preference,
      updatedOperations
    );
    OnboardingDal.updateField(
      '/beneficiary_info',
      data.beneficiary_info,
      updatedOperations
    );
    OnboardingDal.updateField(
      '/preferred_location',
      data.preferred_location,
      updatedOperations
    );
  }

  static async updateImpactStrategy(data) {
    const updatedOperations = [];
    OnboardingDal.updateAllOperations(data, updatedOperations);
    const updatedDoc = await OrganisationDal.updateAllByPatch(
      data.organisationId,
      updatedOperations
    );
    return updatedDoc;
  }

  static async updateOnboardingOperations(data, updatedOperations) {
    OnboardingDal.updateField(
      '/onboarding_stage',
      data.onboardingStage,
      updatedOperations
    );
    OnboardingDal.updateField(
      '/onboarding_status',
      data.onboardingStatus,
      updatedOperations
    );
  }

  static async updateOnboardingStatus(params) {
    const updatedOperations = [];
    OnboardingDal.updateOnboardingOperations(params, updatedOperations);
    const updatedDoc = await OrganisationDal.updateAllByPatch(
      params.organisationId,
      updatedOperations
    );
    return {
      onboardingStatus: updatedDoc.onboarding_status,
      onboardingStage: updatedDoc.onboarding_stage,
    };
  }

  static async saveFocusArea(organisationId, impactAreaInfo) {
    try {
      const updatedDoc = await OrganisationDal.updateByPatch(
        organisationId,
        impactAreaInfo,
        'impact_area_info'
      );
      return updatedDoc;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async saveProfileInfoOperations(data, updatedOperations) {
    OnboardingDal.updateField('/website', data.website, updatedOperations);
    OnboardingDal.updateField(
      '/annual_revenue',
      data.annualRevenue,
      updatedOperations
    );
    OnboardingDal.updateField(
      '/overview',
      data?.overview || '',
      updatedOperations
    );
    OnboardingDal.updateField('/footprint', data.footprint, updatedOperations);
    OnboardingDal.updateField(
      '/entity_type_data',
      {
        entity_type: data.entityType,
        entity_value: null,
      },
      updatedOperations
    );
  }

  static async saveProfileInfo(params) {
    try {
      const updatedOperations = [];
      OnboardingDal.saveProfileInfoOperations(params, updatedOperations);
      const updatedDoc = await OrganisationDal.updateAllByPatch(
        params.id,
        updatedOperations
      );
      return updatedDoc;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }
}
module.exports = OnboardingDal;
