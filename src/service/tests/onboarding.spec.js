/* eslint-disable jest/no-commented-out-tests */
const OnboardingService = require('../onboarding');
const ERROR_CODES = require('../../constant/errorMessages');
const CustomError = require('../../utils/error');
const OnboardingDal = require('../../dal/onboarding');

jest.mock('../../dal/onboarding', () => ({
  saveFocusArea: jest.fn(),
  updatePreferredLocation: jest.fn(),
  updateAdditionalPerferences: jest.fn(),
  updateBeneficiaryInfo: jest.fn(),
}));

describe('service/OnboardingService', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('saveFocusArea()', () => {
    it(`should successfully save focus area`, async () => {
      const organisationId = '1234';
      const impactAreaInfo = [];
      const expectedResult = {};
      OnboardingDal.saveFocusArea.mockResolvedValue(expectedResult);
      const result = await OnboardingService.saveFocusArea(
        organisationId,
        impactAreaInfo
      );
      expect(OnboardingDal.saveFocusArea).toHaveBeenCalledWith(
        organisationId,
        impactAreaInfo
      );
      expect(result).toEqual(expectedResult);
    });

    it(`should throw CustomError with INTERNAL_SERVER_ERROR code on failure`, async () => {
      const organisationId = '1234';
      const impactAreaInfo = [];
      OnboardingDal.saveFocusArea.mockRejectedValue(
        new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR)
      );
      expect(OnboardingDal.saveFocusArea).not.toHaveBeenCalled();

      await expect(
        OnboardingService.saveFocusArea(organisationId, impactAreaInfo)
      ).rejects.toThrow(CustomError);
    });
  });
  describe('savePerferenceLocation()', () => {
    it(`should successfully save Perference Location`, async () => {
      const organisationId = '1234';
      const preferredLocation = [];
      const expectedResult = {};
      OnboardingDal.updatePreferredLocation.mockResolvedValue(expectedResult);
      const result = await OnboardingService.savePerferenceLocation(
        preferredLocation,
        organisationId
      );
      expect(OnboardingDal.updatePreferredLocation).toHaveBeenCalledWith(
        preferredLocation,
        organisationId
      );
      expect(result).toEqual(expectedResult);
    });

    it(`should throw CustomError with INTERNAL_SERVER_ERROR code on failure`, async () => {
      const organisationId = '1234';
      const preferredLocation = [];
      OnboardingDal.updatePreferredLocation.mockRejectedValue(
        new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR)
      );
      expect(OnboardingDal.updatePreferredLocation).not.toHaveBeenCalled();

      await expect(
        OnboardingService.savePerferenceLocation(
          preferredLocation,
          organisationId
        )
      ).rejects.toThrow(CustomError);
    });
  });
  describe('saveAdditionalPerferences()', () => {
    it(`should successfully save Additional Perferences`, async () => {
      const organisationId = '1234';
      const preferredLocation = [];
      const expectedResult = {};
      OnboardingDal.updateAdditionalPerferences.mockResolvedValue(
        expectedResult
      );
      const result = await OnboardingService.saveAdditionalPerferences(
        preferredLocation,
        organisationId
      );
      expect(OnboardingDal.updateAdditionalPerferences).toHaveBeenCalledWith(
        preferredLocation,
        organisationId
      );
      expect(result).toEqual(expectedResult);
    });

    it(`should throw CustomError with INTERNAL_SERVER_ERROR code on failure`, async () => {
      const organisationId = '1234';
      const preferredLocation = [];
      OnboardingDal.updateAdditionalPerferences.mockRejectedValue(
        new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR)
      );
      expect(OnboardingDal.updateAdditionalPerferences).not.toHaveBeenCalled();

      await expect(
        OnboardingService.saveAdditionalPerferences(
          preferredLocation,
          organisationId
        )
      ).rejects.toThrow(CustomError);
    });
  });
  describe('saveBeneficiaryClassifications()', () => {
    it(`should successfully save Beneficiary Classifications`, async () => {
      const organisationId = '1234';
      const typeSubclassifications = [];
      const expectedResult = {};
      OnboardingDal.updateBeneficiaryInfo.mockResolvedValue(expectedResult);
      const result = await OnboardingService.saveBeneficiaryClassifications(
        typeSubclassifications,
        organisationId
      );
      expect(OnboardingDal.updateBeneficiaryInfo).toHaveBeenCalledWith(
        typeSubclassifications,
        organisationId
      );
      expect(result).toEqual(expectedResult);
    });

    it(`should throw CustomError with INTERNAL_SERVER_ERROR code on failure`, async () => {
      const organisationId = '1234';
      const typeSubclassifications = [];
      OnboardingDal.updateBeneficiaryInfo.mockRejectedValue(
        new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR)
      );
      expect(OnboardingDal.updateBeneficiaryInfo).not.toHaveBeenCalled();

      await expect(
        OnboardingService.saveBeneficiaryClassifications(
          typeSubclassifications,
          organisationId
        )
      ).rejects.toThrow(CustomError);
    });
  });
});

//   describe('savePerferenceLocation', () => {
//     it('should save preference locations successfully', async () => {
//       const countries = [
//         { countryId: 1, organisationId: 123, region: 'Region1' },
//         { countryId: 2, organisationId: 123, region: 'Region2' },
//       ];

//       // Mock the return value of OrganisationLocationDal.bulkCreate
//       const expectedResult = 'Saved successfully';
//       OrganisationLocationDal.bulkCreate.mockResolvedValue(expectedResult);

//       // Call the function
//       const result = await OnboardingService.savePerferenceLocation(countries);

//       // Assertions
//       expect(OrganisationLocationDal.bulkCreate).toHaveBeenCalledWith(
//         countries
//       );
//       expect(result).toEqual(expectedResult);
//     });

//     // Add more test cases if needed
//   });

//   describe('listCountries', () => {
//     it('should return a list of countries', async () => {
//       // Mocked list of countries
//       const mockedCountries = [
//         { id: 1, name: 'Country1' },
//         { id: 2, name: 'Country2' },
//       ];

//       // Mock the return value of CountryDal.findAll
//       CountryDal.findAll.mockResolvedValue(mockedCountries);

//       // Call the function
//       const result = await OnboardingService.listCountries();

//       // Assertions
//       expect(CountryDal.findAll).toHaveBeenCalled();
//       expect(result).toEqual(mockedCountries);
//     });

//     // Add more test cases if needed
//   });

//   describe('AddAdditionalPerferences', () => {
//     it('should add additional preferences successfully', async () => {
//       // Mocked body
//       const body = {
//         additionPerferences: 'Additional preferences',
//         organisationId: 123,
//       };

//       // Mock the return value of OrganisationDal.findOne
//       const mockedOrganisation = { id: 123, name: 'OrganisationName' };
//       OrganisationDal.findOne.mockResolvedValue(mockedOrganisation);

//       // Mock the return value of OrganisationDal.updateById
//       const expectedResult = { success: true };
//       OrganisationDal.updateById.mockResolvedValue(expectedResult);

//       // Call the function
//       const result = await OnboardingService.AddAdditionalPerferences(body);

//       // Assertions
//       expect(OrganisationDal.findOne).toHaveBeenCalledWith({
//         id: body.organisationId,
//       });
//       expect(OrganisationDal.updateById).toHaveBeenCalledWith(
//         body.organisationId,
//         {
//           additionalPreference: body.additionPerferences,
//         }
//       );
//       expect(result).toEqual(expectedResult);
//     });

//     it('should throw error if organisation is not found', async () => {
//       // Mocked body
//       const body = {
//         additionPerferences: 'Additional preferences',
//         organisationId: 123,
//       };

//       // Mock the return value of OrganisationDal.findOne
//       OrganisationDal.findOne.mockResolvedValue(null);

//       // Call the function and expect it to throw an error
//       await expect(
//         OnboardingService.AddAdditionalPerferences(body)
//       ).rejects.toThrowError(
//         new CustomError(ERROR_CODES.ORGANISATION_NOT_FOUND)
//       );
//       expect(OrganisationDal.findOne).toHaveBeenCalledWith({
//         id: body.organisationId,
//       });
//     });

//     // Add more test cases if needed
//   });

//   describe('saveBeneficiaryClassifications', () => {
//     it('should save beneficiary classifications successfully', async () => {
//       // Mocked input arrays
//       const beneficiaryTypeIdArr = [
//         { beneficiaryTypeId: 1, organisationId: 123 },
//       ];
//       const beneficiaryClassificationArr = [
//         { beneficiaryClassificationId: 2, organisationId: 123 },
//       ];
//       const beneficiarySubClassificationArr = [
//         { beneficiarySubclassificationId: 3, organisationId: 123 },
//       ];

//       // Mocked results
//       const mockedBeneficiaryType = [{ id: 1, name: 'BeneficiaryType' }];
//       const mockedBeneficiaryClassification = [
//         { id: 2, name: 'BeneficiaryClassification' },
//       ];
//       const mockedBeneficiarySubClassification = [
//         { id: 3, name: 'BeneficiarySubClassification' },
//       ];

//       // Mock the return value of OrganisationBeneficiaryTypeDal.bulkCreate
//       OrganisationBeneficiaryTypeDal.bulkCreate.mockResolvedValue(
//         mockedBeneficiaryType
//       );
//       OrganisationBeneficiaryClassificationDal.bulkCreate.mockResolvedValue(
//         mockedBeneficiaryClassification
//       );
//       OrganisationBeneficiarySubclassificationDal.bulkCreate.mockResolvedValue(
//         mockedBeneficiarySubClassification
//       );

//       // Call the function
//       const result = await OnboardingService.saveBeneficiaryClassifications(
//         beneficiaryTypeIdArr,
//         beneficiaryClassificationArr,
//         beneficiarySubClassificationArr
//       );

//       // Assertions
//       expect(OrganisationBeneficiaryTypeDal.bulkCreate).toHaveBeenCalledWith(
//         beneficiaryTypeIdArr
//       );
//       expect(
//         OrganisationBeneficiaryClassificationDal.bulkCreate
//       ).toHaveBeenCalledWith(beneficiaryClassificationArr);
//       expect(
//         OrganisationBeneficiarySubclassificationDal.bulkCreate
//       ).toHaveBeenCalledWith(beneficiarySubClassificationArr);
//       expect(result).toEqual({
//         beneficiaryType: mockedBeneficiaryType,
//         beneficiaryClassification: mockedBeneficiaryClassification,
//         beneficiarySubClassification: mockedBeneficiarySubClassification,
//       });
//     });

//     // Add more test cases if needed
//   });

//   describe('listOrganisationEntity', () => {
//     it('should list organisation entity types with their values successfully', async () => {
//       // Mocked organisation entity types
//       const mockedOrganisationEntityTypes = [
//         { id: 1, name: 'Type1' },
//         { id: 2, name: 'Type2' },
//       ];

//       // Mocked organisation entity values
//       const mockedOrganisationEntityValues = [
//         { id: 1, organisationEntityTypeId: 1, value: 'Value1' },
//         { id: 2, organisationEntityTypeId: 1, value: 'Value2' },
//         { id: 3, organisationEntityTypeId: 2, value: 'Value3' },
//       ];

//       // Mock the return value of OrganisationEntityTypeDal.findAll
//       OrganisationEntityTypeDal.findAll.mockResolvedValue(
//         mockedOrganisationEntityTypes
//       );

//       // Mock the return value of OrganisationEntityValueDal.findAll
//       OrganisationEntityValueDal.findAll.mockResolvedValue(
//         mockedOrganisationEntityValues
//       );

//       // Call the function
//       const result = await OnboardingService.listOrganisationEntity();

//       // Assertions
//       expect(OrganisationEntityTypeDal.findAll).toHaveBeenCalled();
//       expect(OrganisationEntityValueDal.findAll).toHaveBeenCalled();

//       // Check that each entity type has its corresponding values
//       expect(result.length).toEqual(mockedOrganisationEntityTypes.length);
//       result.forEach((entityType) => {
//         const expectedValues = mockedOrganisationEntityValues.filter(
//           (value) => value.organisationEntityTypeId === entityType.id
//         );
//         expect(entityType.entityTypesValues).toEqual(expectedValues);
//       });
//     });

//     // Add more test cases if needed
//   });

//   describe('listImpactAreas', () => {
//     it('should list impact areas with their sub-impact areas successfully', async () => {
//       // Mocked impact areas
//       const mockedImpactAreas = [
//         { id: 1, name: 'ImpactArea1' },
//         { id: 2, name: 'ImpactArea2' },
//       ];

//       // Mocked sub-impact areas
//       const mockedSubImpactAreas = [
//         { id: 1, impactAreaId: 1, name: 'SubImpactArea1' },
//         { id: 2, impactAreaId: 1, name: 'SubImpactArea2' },
//         { id: 3, impactAreaId: 2, name: 'SubImpactArea3' },
//       ];

//       // Mock the return value of ImpactAreaDal.findAll
//       ImpactAreaDal.findAll.mockResolvedValue(mockedImpactAreas);

//       // Mock the return value of SubimpactAreaDal.findAll
//       SubimpactAreaDal.findAll.mockResolvedValue(mockedSubImpactAreas);

//       // Call the function
//       const result = await OnboardingService.listImpactAreas();

//       // Assertions
//       expect(ImpactAreaDal.findAll).toHaveBeenCalled();
//       expect(SubimpactAreaDal.findAll).toHaveBeenCalled();

//       // Check that each impact area has its corresponding sub-impact areas
//       expect(result.length).toEqual(mockedImpactAreas.length);
//       result.forEach((impactArea) => {
//         const expectedSubImpactAreas = mockedSubImpactAreas.filter(
//           (subImpact) => subImpact.impactAreaId === impactArea.id
//         );
//         expect(impactArea.subImpactArea).toEqual(expectedSubImpactAreas);
//       });
//     });

//     // Add more test cases if needed
//   });

//   describe('listBeneficiariesTypes', () => {
//     it('should list beneficiary types successfully', async () => {
//       // Mocked beneficiary types
//       const mockedBeneficiaryTypes = [
//         { id: 1, name: 'Type1' },
//         { id: 2, name: 'Type2' },
//       ];

//       // Mock the return value of BeneficiaryTypeDal.findAll
//       BeneficiaryTypeDal.findAll.mockResolvedValue(mockedBeneficiaryTypes);

//       // Call the function
//       const result = await OnboardingService.listBeneficiariesTypes();

//       // Assertions
//       expect(BeneficiaryTypeDal.findAll).toHaveBeenCalled();
//       expect(result).toEqual(mockedBeneficiaryTypes);
//     });

//     // Add more test cases if needed
//   });

//   describe('listBeneficiaries', () => {
//     it('should list beneficiaries with their classifications and sub-classifications successfully', async () => {
//       // Mocked beneficiary classifications
//       const mockedBeneficiaryClassifications = [
//         { id: 1, name: 'Classification1' },
//         { id: 2, name: 'Classification2' },
//       ];

//       // Mocked beneficiary sub-classifications
//       const mockedBeneficiarySubClassifications = [
//         { id: 1, beneficiaryClassificationId: 1, name: 'SubClassification1' },
//         { id: 2, beneficiaryClassificationId: 1, name: 'SubClassification2' },
//         { id: 3, beneficiaryClassificationId: 2, name: 'SubClassification3' },
//       ];

//       // Mocked beneficiary types
//       const mockedBeneficiaryTypes = [
//         { id: 1, name: 'Type1' },
//         { id: 2, name: 'Type2' },
//       ];

//       // Mocked classification types
//       const mockedClassificationTypes = [
//         { beneficiaryTypeId: 1, beneficiaryClassificationId: 1 },
//         { beneficiaryTypeId: 1, beneficiaryClassificationId: 2 },
//         { beneficiaryTypeId: 2, beneficiaryClassificationId: 1 },
//       ];

//       // Mock the return value of BeneficiaryClassificationDal.findAll
//       BeneficiaryClassificationDal.findAll.mockResolvedValue(
//         mockedBeneficiaryClassifications
//       );

//       // Mock the return value of BeneficiarySubclassificationDal.findAll
//       BeneficiarySubclassificationDal.findAll.mockResolvedValue(
//         mockedBeneficiarySubClassifications
//       );

//       // Mock the return value of BeneficiaryTypeDal.findAll
//       BeneficiaryTypeDal.findAll.mockResolvedValue(mockedBeneficiaryTypes);

//       // Mock the return value of ClassificationTypeDal.findAll
//       ClassificationTypeDal.findAll.mockResolvedValue(
//         mockedClassificationTypes
//       );

//       // Call the function
//       const result = await OnboardingService.listBeneficiaries();

//       // Assertions
//       expect(BeneficiaryClassificationDal.findAll).toHaveBeenCalled();
//       expect(BeneficiarySubclassificationDal.findAll).toHaveBeenCalled();
//       expect(BeneficiaryTypeDal.findAll).toHaveBeenCalled();
//       expect(ClassificationTypeDal.findAll).toHaveBeenCalled();

//       // Check that each beneficiary type has its corresponding classifications and sub-classifications
//       expect(result.length).toEqual(mockedBeneficiaryTypes.length);
//       result.forEach((beneficiaryType) => {
//         const expectedClassifications = mockedBeneficiaryClassifications.filter(
//           (classification) =>
//             mockedClassificationTypes.some(
//               (type) =>
//                 type.beneficiaryTypeId === beneficiaryType.id &&
//                 type.beneficiaryClassificationId === classification.id
//             )
//         );
//         expect(beneficiaryType.BeneficiaryClassification).toEqual(
//           expectedClassifications.map((classification) => ({
//             ...classification,
//             BeneficiarySubclassification:
//               mockedBeneficiarySubClassifications.filter(
//                 (subClassification) =>
//                   subClassification.beneficiaryClassificationId ===
//                   classification.id
//               ),
//           }))
//         );
//       });
//     });

//     // Add more test cases if needed
//   });

//   describe('organisationImpactArea', () => {
//     it('should return organisation impact areas and sub-impact areas for a given organisation ID', async () => {
//       // Arrange
//       const organisationId = 123;
//       const expectedImpactAreaOrg = [
//         { id: 1, name: 'Impact Area 1' },
//         { id: 2, name: 'Impact Area 2' },
//       ];
//       const expectedSubImpactAreaOrg = [
//         { id: 3, name: 'Sub-Impact Area 1' },
//         { id: 4, name: 'Sub-Impact Area 2' },
//       ];
//       OrganisationImpactAreaDal.findAll.mockResolvedValueOnce(
//         expectedImpactAreaOrg
//       );
//       OrganisationSubimpactAreaDal.findAll.mockResolvedValueOnce(
//         expectedSubImpactAreaOrg
//       );

//       // Act
//       const result =
//         await OnboardingService.organisationImpactArea(organisationId);

//       // Assert
//       expect(result).toEqual({
//         orgainsationImpactArea: expectedImpactAreaOrg,
//         orgainsationSubImpactArea: expectedSubImpactAreaOrg,
//       });
//       expect(OrganisationImpactAreaDal.findAll).toHaveBeenCalledWith({
//         where: { organisationId: organisationId },
//       });
//       expect(OrganisationSubimpactAreaDal.findAll).toHaveBeenCalledWith({
//         where: { organisationId: organisationId },
//       });
//     });

//     // Add more test cases for edge cases if necessary
//   });

//   describe('updateOnboardingStatus', () => {
//     const req = {
//       organisationId: 1,
//       onboardingStage: 2,
//       onboardingStatus: 'Inprogress',
//     };
//     it('should update onboarding status successfully', async () => {
//       OrganisationDal.findOne.mockResolvedValueOnce({
//         id: req.organisationId,
//       });
//       OrganisationDal.updateById.mockResolvedValueOnce(true);

//       const result = await OnboardingService.updateOnboardingStatus(req);

//       expect(OrganisationDal.findOne).toHaveBeenCalledWith({
//         id: req.organisationId,
//       });

//       expect(OrganisationDal.updateById).toHaveBeenCalledWith(
//         req.organisationId,
//         {
//           onboardingStage: req.onboardingStage,
//           onboardingStatus: req.onboardingStatus,
//         }
//       );
//       expect(result).toBe(true);
//     });

//     it('should throw error if organisation is not found', async () => {
//       OrganisationDal.findOne.mockResolvedValueOnce(null);
//       await expect(
//         OnboardingService.updateOnboardingStatus(req)
//       ).rejects.toThrowError(ERROR_CODES.ORGANISATION_NOT_FOUND);
//       expect(OrganisationDal.updateById).not.toHaveBeenCalled();
//     });

//     it('should throw error if update operation fails', async () => {
//       OrganisationDal.findOne.mockResolvedValueOnce({ id: req.organisationId });
//       OrganisationDal.updateById.mockResolvedValueOnce(false);
//       await expect(
//         OnboardingService.updateOnboardingStatus(req)
//       ).rejects.toThrowError(ERROR_CODES.INTERNAL_SERVER_ERROR);
//     });
//   });
// });
