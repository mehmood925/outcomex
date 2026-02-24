const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const OnboardingDal = require('../dal/onboarding');
const DefaultDataService = require('./defaultData');

class OnboardingService {
  static async savePerferenceLocation(preferredLocation, organisation) {
    try {
      const result = await OnboardingDal.updatePreferredLocation(
        preferredLocation,
        organisation
      );
      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async saveAdditionalPerferences(additionalPreference, organisationId) {
    try {
      const result = await OnboardingDal.updateAdditionalPerferences(
        additionalPreference,
        organisationId
      );
      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getBeneficiaryData() {
    const result = await DefaultDataService.getBeneficiaryData();
    return result;
  }

  static async saveBeneficiaryClassifications(
    typeSubclassifications,
    organisationId
  ) {
    try {
      const result = await OnboardingDal.updateBeneficiaryInfo(
        typeSubclassifications,
        organisationId
      );
      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async updateImpactStrategy(data) {
    try {
      await OnboardingDal.updateImpactStrategy(data);
      return true;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async updateOnboardingStatus(params) {
    try {
      return await OnboardingDal.updateOnboardingStatus(params);
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async saveFocusArea(organisationId, impactAreaInfo) {
    try {
      const result = await OnboardingDal.saveFocusArea(
        organisationId,
        impactAreaInfo
      );
      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async saveProfileInfo(params) {
    try {
      const result = await OnboardingDal.saveProfileInfo(params);
      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }
  //   static async listBeneficiaries(req) {
  //     let [
  //       beneficiaryClassifications,
  //       beneficiarySubClassifications,
  //       beneficiaryType,
  //       classificationType,
  //     ] = await Promise.all([
  //       BeneficiaryClassificationDal.findAll(),
  //       BeneficiarySubclassificationDal.findAll(),
  //       BeneficiaryTypeDal.findAll(),
  //       ClassificationTypeDal.findAll(),
  //     ]);
  //     beneficiaryType.forEach((type) => {
  //       type.BeneficiaryClassification = classificationType
  //         .filter((classType) => classType.beneficiaryTypeId === type.id)
  //         .map((classType) =>
  //           beneficiaryClassifications.find(
  //             (beneficiary) =>
  //               beneficiary.id === classType.beneficiaryClassificationId
  //           )
  //         );
  //     });
  //     for (let types of beneficiaryType) {
  //       for (let beneficiary of types.BeneficiaryClassification) {
  //         let respArr = [];
  //         for (let subBeneficiary of beneficiarySubClassifications) {
  //           if (beneficiary.id === subBeneficiary.beneficiaryClassificationId) {
  //             respArr.push(subBeneficiary);
  //           }
  //         }
  //         beneficiary.BeneficiarySubclassification = respArr;
  //       }
  //     }

  //     return beneficiaryType;
  //   }

  //   static async listBeneficiariesTypes(req) {
  //     let beneficiaryType = await BeneficiaryTypeDal.findAll();
  //     return beneficiaryType;
  //   }

  //   static async listImpactAreas(req) {
  //     let [impactAreas, subImpactAreas] = await Promise.all([
  //       ImpactAreaDal.findAll(),
  //       SubimpactAreaDal.findAll(),
  //     ]);
  //     for (let impact of impactAreas) {
  //       let resp = [];
  //       for (let subImpact of subImpactAreas) {
  //         if (impact.id === subImpact.impactAreaId) {
  //           resp.push(subImpact);
  //         }
  //       }
  //       impact.subImpactArea = resp;
  //     }
  //     return impactAreas;
  //   }

  //   static async listOrganisationEntity(req) {
  //     let [organisationEntityTypes, organisationEntityValues] = await Promise.all(
  //       [
  //         OrganisationEntityTypeDal.findAll(),
  //         OrganisationEntityValueDal.findAll(),
  //       ]
  //     );
  //     for (let entity of organisationEntityTypes) {
  //       let resp = [];
  //       for (let entityValues of organisationEntityValues) {
  //         if (entity.id === entityValues.organisationEntityTypeId) {
  //           resp.push(entityValues);
  //         }
  //       }
  //       entity.entityTypesValues = resp;
  //     }
  //     return organisationEntityTypes;
  //   }

  //   static async saveBeneficiaryClassifications(
  //     beneficiaryTypeIdArr,
  //     beneficiaryClassificationArr,
  //     beneficiarySubClassificationArr,
  //     organisationId
  //   ) {
  //     await Promise.all([
  //       OrganisationBeneficiaryTypeDal.delete({ where: { organisationId } }),
  //       OrganisationBeneficiaryClassificationDal.delete({
  //         where: { organisationId },
  //       }),
  //       OrganisationBeneficiarySubclassificationDal.delete({
  //         where: { organisationId },
  //       }),
  //     ]);

  //     const [
  //       beneficiaryType,
  //       beneficiaryClassification,
  //       beneficiarySubClassification,
  //     ] = await Promise.all([
  //       OrganisationBeneficiaryTypeDal.bulkCreate(beneficiaryTypeIdArr),
  //       OrganisationBeneficiaryClassificationDal.bulkCreate(
  //         beneficiaryClassificationArr
  //       ),
  //       OrganisationBeneficiarySubclassificationDal.bulkCreate(
  //         beneficiarySubClassificationArr
  //       ),
  //     ]);
  //     return {
  //       beneficiaryType: beneficiaryType,
  //       beneficiaryClassification: beneficiaryClassification,
  //       beneficiarySubClassification: beneficiarySubClassification,
  //     };
  //   }
  //

  //   static async saveFocusArea(organisationId, impactAreaIds, subImpactAreaIds) {
  //     await Promise.all([
  //       OrganisationImpactAreaDal.delete({ where: { organisationId } }),
  //       OrganisationSubimpactAreaDal.delete({
  //         where: { organisationId },
  //       }),
  //     ]);

  //     await Promise.all([
  //       ...impactAreaIds.map(async (impactAreaId) => {
  //         const exists = await ImpactAreaDal.findById(impactAreaId);
  //         if (exists) {
  //           await OrganisationImpactAreaDal.create({
  //             organisationId,
  //             impactAreaId,
  //           });
  //         } else {
  //           throw new CustomError(ERROR_CODES.IMPACT_AREA_NOT_FOUND);
  //         }
  //       }),
  //       ...subImpactAreaIds.map(async (subImpactAreaId) => {
  //         const exists = await SubimpactAreaDal.findById(subImpactAreaId);
  //         if (exists) {
  //           await OrganisationSubimpactAreaDal.create({
  //             organisationId,
  //             subImpactAreaId,
  //           });
  //         } else {
  //           throw new CustomError(ERROR_CODES.SUB_IMPACT_AREA_NOT_FOUND);
  //         }
  //       }),
  //     ]);

  //     return {
  //       organisationUpdated: true,
  //     };
  //   }

  //   static async listCountries(req) {
  //     let countries = await CountryDal.findAll();
  //     return countries;
  //   }

  //   static async savePerferenceLocation(countries, organisationId) {
  //     await OrganisationLocationDal.destroy({ where: { organisationId } });

  //     let result = OrganisationLocationDal.bulkCreate(countries);
  //     return result;
  //   }

  //   static async organisationImpactArea(organisationId) {
  //     let [impactAreaOrg, subImpactAreaOrg] = await Promise.all([
  //       OrganisationImpactAreaDal.findAll({
  //         where: { organisationId },
  //         include: [
  //           {
  //             model: ImpactArea,
  //             attributes: ['id', 'title', 'description'],
  //           },
  //         ],
  //         nest: true,
  //       }),
  //       OrganisationSubimpactAreaDal.findAll({
  //         where: { organisationId },
  //         include: [
  //           {
  //             model: SubimpactArea,
  //             attributes: ['id', 'title', 'description'],
  //           },
  //         ],
  //         nest: true,
  //       }),
  //     ]);
  //     return {
  //       orgainsationImpactArea: impactAreaOrg,
  //       orgainsationSubImpactArea: subImpactAreaOrg,
  //     };
  //   }

  //   static async listOrganisationBeneficiaries(organisationId) {
  //     let organisation = await OrganisationDal.findOne({ id: organisationId });
  //     if (!organisation) {
  //       throw new CustomError(ERROR_CODES.ORGANISATION_NOT_FOUND);
  //     }
  //     const beneficiaryTypes = await OrganisationBeneficiaryTypeDal.findAll({
  //       where: { organisationId },
  //     });
  //     const beneficiaryClassifications =
  //       await OrganisationBeneficiaryClassificationDal.findAll({
  //         where: { organisationId },
  //       });
  //     const beneficiarySubClassifications =
  //       await OrganisationBeneficiarySubclassificationDal.findAll({
  //         where: { organisationId },
  //       });
  //     return {
  //       beneficiaryTypes,
  //       beneficiaryClassifications,
  //       beneficiarySubClassifications,
  //     };
  //   }
}
module.exports = OnboardingService;
