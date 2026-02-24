const ProgramController = require('../program');
const ProgramService = require('../../service/program');
const { responseHandler } = require('../../utils/response');
const SUCCESS_CODES = require('../../constant/successMessage');
const ChannelPartnerController = require('../channelPartner');

jest.mock('../../utils/response', () => ({
  responseHandler: jest.fn(),
}));

jest.mock('../channelPartner');
jest.mock('../../service/program');
describe('ProgramController', () => {
  describe('getSingleProgram', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should call ProgramService.getSingleProgram with the correct programId', async () => {
      const req = {
        query: {
          programId: '6866-aWdwX2FwcHNfZGIucHJvZ3JhbXMucHJvZ3JhbWlkLjY4NjY= ',
        },
      };
      const res = {};
      const next = jest.fn();

      ProgramService.getSingleProgram.mockResolvedValueOnce([]);

      await ProgramController.getSingleProgram(req, res, next);

      expect(ProgramService.getSingleProgram).toHaveBeenCalledWith({
        id: '6866-aWdwX2FwcHNfZGIucHJvZ3JhbXMucHJvZ3JhbWlkLjY4NjY= ',
      });
    });

    it('should call responseHandler with the result if ProgramService.getSingleProgram succeeds', async () => {
      const req = {
        query: {
          programId: '6866-aWdwX2FwcHNfZGIucHJvZ3JhbXMucHJvZ3JhbWlkLjY4NjY= ',
        },
      };
      const res = {};
      const next = jest.fn();

      ProgramService.getSingleProgram.mockResolvedValueOnce([]);

      await ProgramController.getSingleProgram(req, res, next);

      expect(responseHandler).toHaveBeenCalledWith({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: [],
        isSuccess: true,
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('searchPrograms', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should call ChannelPartnerController.getCPPreferences and ProgramService.searchAllPrograms with correct parameters', async () => {
      const req = {
        body: { pageSize: 1, continuationToken: '' },
        query: { key: 'Ind' },
      };
      const res = {};
      const next = jest.fn();
      const mockCPPreferences = {};
      ChannelPartnerController.getCPPreferences.mockResolvedValueOnce(
        mockCPPreferences
      );

      const mockSearchResult = {};
      ProgramService.searchAllPrograms.mockResolvedValueOnce(mockSearchResult);

      await ProgramController.searchPrograms(req, res, next);

      expect(ChannelPartnerController.getCPPreferences).toHaveBeenCalledWith({
        url: 'avpn.outcomex.com',
      });

      expect(ProgramService.searchAllPrograms).toHaveBeenCalledWith(
        mockCPPreferences,
        req.body.pageSize,
        req.body.continuationToken,
        req.query.key
      );
    });

    it('should call responseHandler with the result if ProgramService.searchAllPrograms succeeds', async () => {
      const mockSearchResult = {};
      ProgramService.searchAllPrograms.mockResolvedValueOnce(mockSearchResult);
      const req = {
        body: { pageSize: 1, continuationToken: '' },
        query: { key: 'Ind' },
      };
      const res = {};
      const next = jest.fn();
      await ProgramController.searchPrograms(req, res, next);
      expect(responseHandler).toHaveBeenCalledWith({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: mockSearchResult,
        isSuccess: true,
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('filterAllPrograms', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    it('should call ChannelPartnerController.getCPPreferences and ProgramService.filterAllPrograms with correct parameters', async () => {
      const req = {
        body: {
          filters: {
            country: [],
            impactArea: [],
            outcome: [],
            subImpactArea: [],
            beneficiaryType: [],
            program: [],
            organisation: [],
            portfolio: [],
            month: null,
          },
        },
      };
      const res = {};
      const next = jest.fn();
      const mockCPPreferences = {};
      ChannelPartnerController.getCPPreferences.mockResolvedValueOnce(
        mockCPPreferences
      );

      const mockFilteredResult = {};
      ProgramService.filterAllPrograms.mockResolvedValueOnce(
        mockFilteredResult
      );

      await ProgramController.filterAllPrograms(req, res, next);

      expect(ChannelPartnerController.getCPPreferences).toHaveBeenCalledWith({
        url: 'avpn.outcomex.com',
      });

      expect(ProgramService.filterAllPrograms).toHaveBeenCalledWith(
        mockCPPreferences,
        req.body.filters
      );
    });

    it('should call responseHandler with the result if ProgramService.filterAllPrograms succeeds', async () => {
      const mockFilteredResult = {};
      ProgramService.filterAllPrograms.mockResolvedValueOnce(
        mockFilteredResult
      );
      const req = {
        body: {
          filters: {
            country: [],
            impactArea: [],
            outcome: [],
            subImpactArea: [],
            beneficiaryType: [],
            program: [],
            organisation: [],
            portfolio: [],
            month: null,
          },
        },
      };
      const res = {};
      const next = jest.fn();

      await ProgramController.filterAllPrograms(req, res, next);
      expect(responseHandler).toHaveBeenCalledWith({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: mockFilteredResult,
        isSuccess: true,
      });

      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('listAllProgramList', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    it('should call ChannelPartnerController.getCPPreferences and ProgramService.getAllPrograms with correct parameters', async () => {
      const req = {
        body: {
          pageSize: 2,
          continuationToken: null,
          filters: {
            country: ['India', 'Malaysia'],
            impactArea: [],
            outcome: [],
            subImpactArea: [],
            beneficiaryType: [],
            program: ['Quality Education for Refugees'],
            organisation: [],
            portfolio: [],
            month: null,
          },
        },
      };
      const res = {};
      const next = jest.fn();
      const mockCPPreferences = {};
      ChannelPartnerController.getCPPreferences.mockResolvedValueOnce(
        mockCPPreferences
      );

      const mockFilteredResult = {};
      ProgramService.getAllPrograms.mockResolvedValueOnce(mockFilteredResult);

      await ProgramController.listAllProgramList(req, res, next);

      expect(ChannelPartnerController.getCPPreferences).toHaveBeenCalledWith({
        url: 'avpn.outcomex.com',
      });

      expect(ProgramService.getAllPrograms).toHaveBeenCalledWith(
        mockCPPreferences,
        req.body.pageSize,
        req.body.continuationToken,
        req.body.filters
      );
    });

    it('should call responseHandler with the result if ProgramService.getAllPrograms succeeds', async () => {
      const mockFilteredResult = {};
      ProgramService.getAllPrograms.mockResolvedValueOnce(mockFilteredResult);
      const req = {
        body: {
          pageSize: 2,
          continuationToken: null,
          filters: {
            country: ['India', 'Malaysia'],
            impactArea: [],
            outcome: [],
            subImpactArea: [],
            beneficiaryType: [],
            program: ['Quality Education for Refugees'],
            organisation: [],
            portfolio: [],
            month: null,
          },
        },
      };
      const res = {};
      const next = jest.fn();

      await ProgramController.listAllProgramList(req, res, next);
      expect(responseHandler).toHaveBeenCalledWith({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: mockFilteredResult,
        isSuccess: true,
      });

      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('listOrganisationPrograms', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    it('should call ProgramService.listOrganisationPrograms with correct parameters', async () => {
      const req = {
        query: {
          pageSize: 5,
          organisationId:
            'aWdwX2FwcHNfZGIub3JnYW5pemF0aW9ucy5vcmdhbml6YXRpb25pZDMxMTg5NA==',
        },
      };
      const res = {};
      const next = jest.fn();
      const mockResult = {};

      ProgramService.listOrganisationPrograms.mockResolvedValueOnce(mockResult);

      await ProgramController.listOrganisationPrograms(req, res, next);

      expect(ProgramService.listOrganisationPrograms).toHaveBeenCalledWith({
        id: req.query.organisationId,
        pageSize: req.query.pageSize,
      });
    });

    it('should call responseHandler with the result if ProgramService.listOrganisationPrograms succeeds', async () => {
      const mockResult = {};
      ProgramService.listOrganisationPrograms.mockResolvedValueOnce(mockResult);
      const req = {
        query: {
          pageSize: 2,
          organisationId:
            'aWdwX2FwcHNfZGIub3JnYW5pemF0aW9ucy5vcmdhbml6YXRpb25pZDMxMTg5NA==',
        },
      };
      const res = {};
      const next = jest.fn();

      await ProgramController.listOrganisationPrograms(req, res, next);
      expect(responseHandler).toHaveBeenCalledWith({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: mockResult,
        isSuccess: true,
      });

      expect(next).not.toHaveBeenCalled();
    });
  });
});
