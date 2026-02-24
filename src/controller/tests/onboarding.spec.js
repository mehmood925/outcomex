/* eslint-disable jest/no-commented-out-tests */
const OnboardingService = require('../../service/onboarding');
const OnboardingController = require('../onboarding');
const OrganisationController = require('../organisation');

jest.mock('../organisation', () => ({
  findOrganisationById: jest.fn(),
}));

describe('OnboardingController', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  describe('saveFocusArea()', () => {
    it('should successfully save focus areas', async () => {
      const req = {
        body: {
          organisationId: '22b91f9e-2ab9-4d79-b5e6-eb2e4e244099',
          impact_area_info: [],
        },
      };

      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };

      const next = jest.fn();

      const findOrganisationByIdMock =
        OrganisationController.findOrganisationById.mockResolvedValueOnce();
      const saveFocusAreaMock = jest.spyOn(OnboardingService, 'saveFocusArea');
      saveFocusAreaMock.mockResolvedValueOnce();

      await OnboardingController.saveFocusArea(req, res, next);

      expect(findOrganisationByIdMock).toHaveBeenCalledWith(
        req.body.organisationId
      );

      expect(saveFocusAreaMock).toHaveBeenCalledWith(
        req.body.organisationId,
        req.body.impact_area_info
      );

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.result).toEqual(result);
    });
  });

  describe('savePerferenceLocation', () => {
    it('should successfully save preference location', async () => {
      const req = {
        body: {
          organisationId: '22b91f9e-2ab9-4d79-b5e6-eb2e4e244099',
          preferred_location: [],
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        isSuccess: true,
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();

      const findOrganisationByIdMock =
        OrganisationController.findOrganisationById.mockResolvedValueOnce();
      await OnboardingController.savePerferenceLocation(req, res, next);
      const savePerferenceLocationMock = jest.spyOn(
        OnboardingService,
        'savePerferenceLocation'
      );
      savePerferenceLocationMock.mockResolvedValueOnce();

      expect(findOrganisationByIdMock).toHaveBeenCalledWith(
        req.body.organisationId
      );
    });
  });
});

describe('saveAdditionalPerferences', () => {
  it('should successfully save the additional preferences', async () => {
    const req = {
      body: {
        organisationId: '1234',
        additionalPreferences: 'Additional preferences',
      },
    };
    const result = {
      code: 200,
      errors: null,
      message: 'Request sucessful',
      isSuccess: true,
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      result,
    };
    const organisationMock = {
      id: '1234',
    };
    const next = jest.fn();
    const findOrganisationByIdMock =
      OrganisationController.findOrganisationById.mockReturnValueOnce(
        organisationMock
      );
    const saveAdditionalPerferencesMock = jest.spyOn(
      OnboardingService,
      'saveAdditionalPerferences'
    );
    saveAdditionalPerferencesMock.mockResolvedValueOnce(true);

    await OnboardingController.saveAdditionalPerferences(req, res, next);

    expect(findOrganisationByIdMock).toHaveBeenCalledWith(
      req.body.organisationId
    );
    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.result).toEqual(result);
  });

  describe('saveBeneficiaryClassifications', () => {
    it('should successfully save BeneficiaryClassifications', async () => {
      const req = {
        body: {
          organisationId: '1234',
          beneficiary_info: [],
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      const organisationMock = {
        id: '1234',
      };
      const findOrganisationByIdMock =
        OrganisationController.findOrganisationById.mockReturnValueOnce(
          organisationMock
        );
      jest
        .spyOn(OnboardingService, 'saveBeneficiaryClassifications')
        .mockResolvedValueOnce(true);
      await OnboardingController.saveBeneficiaryClassifications(req, res, next);

      expect(res.result).toEqual(result);
      expect(findOrganisationByIdMock).toHaveBeenCalledWith(
        req.body.organisationId
      );
      expect(
        OnboardingService.saveBeneficiaryClassifications
      ).toHaveBeenCalledWith(req.body.beneficiary_info, organisationMock.id);
    });
  });
});

// describe('listBeneficiaries()', () => {
//   it('should success to return - listBeneficiaries', async () => {
//     const req = {};
//     const res = {
//       status: jest.fn().mockReturnThis(),
//       result: null,
//     };
//     const next = jest.fn();
//     const mockResp = ['post1', 'post2'];
//     jest
//       .spyOn(OnboardingService, 'listBeneficiaries')
//       .mockResolvedValueOnce(mockResp);
//     await OnboardingController.listBeneficiaries(req, res, next);
//   });
// });

// describe('listBeneficiariesTypes()', () => {
//   it('should success to return - listBeneficiariesTypes', async () => {
//     const req = {};
//     const res = {
//       status: jest.fn().mockReturnThis(),
//       result: null,
//     };
//     const next = jest.fn();
//     const mockResp = ['post1', 'post2'];
//     jest
//       .spyOn(OnboardingService, 'listBeneficiariesTypes')
//       .mockResolvedValueOnce(mockResp);
//     await OnboardingController.listBeneficiariesTypes(req, res, next);
//   });
// });

// describe('listImpactAreas()', () => {
//   it('should success to return - listImpactAreas', async () => {
//     const req = {};
//     const res = {
//       status: jest.fn().mockReturnThis(),
//       result: null,
//     };
//     const next = jest.fn();
//     const mockResp = ['post1', 'post2'];
//     jest
//       .spyOn(OnboardingService, 'listImpactAreas')
//       .mockResolvedValueOnce(mockResp);
//     await OnboardingController.listImpactAreas(req, res, next);
//   });
// });

// describe('listOrganisationEntity()', () => {
//   it('should success to return - listOrganisationEntity', async () => {
//     const req = {};
//     const res = {
//       status: jest.fn().mockReturnThis(),
//       result: null,
//     };
//     const next = jest.fn();
//     const mockResp = ['post1', 'post2'];
//     jest
//       .spyOn(OnboardingService, 'listOrganisationEntity')
//       .mockResolvedValueOnce(mockResp);
//     await OnboardingController.listOrganisationEntity(req, res, next);
//   });
// });
// describe('AddAdditionalPerferences()', () => {
//   it('should success to return - AddAdditionalPerferences', async () => {
//     const req = {};
//     const res = {
//       status: jest.fn().mockReturnThis(),
//       result: null,
//     };
//     const next = jest.fn();
//     const mockResp = ['post1', 'post2'];
//     jest
//       .spyOn(OnboardingService, 'AddAdditionalPerferences')
//       .mockResolvedValueOnce(mockResp);
//     await OnboardingController.AddAdditionalPerferences(req, res, next);
//   });
// });
// describe('listCountries()', () => {
//   it('should success to return - AddAdditionalPerferences', async () => {
//     const req = {};
//     const res = {
//       status: jest.fn().mockReturnThis(),
//       result: null,
//     };
//     const next = jest.fn();
//     const mockResp = ['post1', 'post2'];
//     jest
//       .spyOn(OnboardingService, 'listCountries')
//       .mockResolvedValueOnce(mockResp);
//     await OnboardingController.listCountries(req, res, next);
//   });
// });

// describe('savePerferenceLocation', () => {
//   it('should save preference locations successfully', async () => {
//     const req = {
//       body: {
//         countries: [
//           { countryId: 1, region: [{ name: 'Region1' }, { name: 'Region2' }] },
//           { countryId: 2, region: [{ name: 'Region3' }, { name: 'Region4' }] },
//         ],
//         organisationId: 123,
//       },
//     };
//     const res = {};
//     const next = jest.fn();

//     // Call the function
//     await OnboardingService.savePerferenceLocation(req, res, next);
//     expect(next).not.toHaveBeenCalled();
//     expect(res).toEqual({});
//   });

//   // Add more test cases for error handling if needed
// });

// describe('organisationImpactArea()', () => {
//   it('should success to return - listBeneficiaries', async () => {
//     const req = {};
//     const res = {
//       status: jest.fn().mockReturnThis(),
//       result: null,
//     };
//     const next = jest.fn();
//     const mockResp = ['post1', 'post2'];
//     jest
//       .spyOn(OnboardingService, 'organisationImpactArea')
//       .mockResolvedValueOnce(mockResp);
//     await OnboardingController.organisationImpactArea(req, res, next);
//   });
// });

// describe('updateOnboardingStatus()', () => {
//   it('should success update onboarding status', async () => {
//     const req = {
//       organisationId: 1,
//       onboardingStage: 2,
//       onboardingStatusss: 'Inprogress',
//     };
//     const res = {
//       status: jest.fn().mockReturnThis(),
//       result: {
//         code: 200,
//         errors: null,
//         message: 'Request sucessful',
//         result: true,
//         isSuccess: true,
//       },
//     };
//     const next = jest.fn();
//     const mockResp = {
//       code: 200,
//       errors: null,
//       message: 'Request sucessful',
//       result: true,
//       isSuccess: true,
//     };
//     jest
//       .spyOn(OnboardingService, 'updateOnboardingStatus')
//       .mockResolvedValueOnce(mockResp);
//     await OnboardingController.updateOnboardingStatus(req, res, next);
//   });
// });
