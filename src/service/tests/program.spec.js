const ProgramService = require('../program');
const ProgramDal = require('../../dal/program');

jest.mock('../../dal/program');

describe('ProgramService', () => {
  describe('getSingleProgram', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should call ProgramDal.getSingleProgram with the correct params', async () => {
      const params = { id: 123 };

      const mockProgram = { id: 123, name: 'Program Name' };
      ProgramDal.getSingleProgram.mockResolvedValueOnce(mockProgram);

      await ProgramService.getSingleProgram(params);

      expect(ProgramDal.getSingleProgram).toHaveBeenCalledWith(params);
    });

    it('should return the result from ProgramDal.getSingleProgram', async () => {
      const params = { id: 123 };

      const mockProgram = { id: 123, name: 'Program Name' };
      ProgramDal.getSingleProgram.mockResolvedValueOnce(mockProgram);

      const result = await ProgramService.getSingleProgram(params);
      expect(result).toEqual(mockProgram);
    });

    it('should throw an error if ProgramDal.getSingleProgram throws an error', async () => {
      const params = { id: 123 };
      const error = new Error('Failed to fetch program');
      ProgramDal.getSingleProgram.mockRejectedValueOnce(error);
      await expect(ProgramService.getSingleProgram(params)).rejects.toThrow(
        error
      );
    });
  });

  describe('searchAllPrograms', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should call ProgramDal.searchPrograms with the correct parameters', async () => {
      const channelPartnerPref = {};
      const pageSize = 1;
      const token = '';
      const key = 'Ind';

      const mockSearchResult = {};
      ProgramDal.searchPrograms.mockResolvedValueOnce(mockSearchResult);
      await ProgramService.searchAllPrograms(
        channelPartnerPref,
        pageSize,
        token,
        key
      );
      expect(ProgramDal.searchPrograms).toHaveBeenCalledWith(
        channelPartnerPref,
        pageSize,
        token,
        key
      );
    });

    it('should return the result from ProgramDal.searchPrograms', async () => {
      const channelPartnerPref = {};
      const pageSize = 1;
      const token = '';
      const key = 'Ind';
      const mockSearchResult = {};
      ProgramDal.searchPrograms.mockResolvedValueOnce(mockSearchResult);
      const result = await ProgramService.searchAllPrograms(
        channelPartnerPref,
        pageSize,
        token,
        key
      );
      expect(result).toEqual(mockSearchResult);
    });
  });
  describe('filterAllPrograms', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should call ProgramDal.searchPrograms with the correct parameters', async () => {
      const channelPartnerPref = {};
      const filters = {
        country: [],
        impactArea: [],
        outcome: [],
        subImpactArea: [],
        beneficiaryType: [],
        program: [],
        organisation: [],
        portfolio: [],
        month: null,
      };

      const mockSearchResult = {};
      ProgramDal.getMarketplaceFilters.mockResolvedValueOnce(mockSearchResult);
      await ProgramService.filterAllPrograms(channelPartnerPref, filters);
      expect(ProgramDal.getMarketplaceFilters).toHaveBeenCalledWith(
        channelPartnerPref,
        filters
      );
    });

    it('should return the result from ProgramDal.searchPrograms', async () => {
      const channelPartnerPref = {};
      const filters = {
        country: [],
        impactArea: [],
        outcome: [],
        subImpactArea: [],
        beneficiaryType: [],
        program: [],
        organisation: [],
        portfolio: [],
        month: null,
      };
      const mockSearchResult = {};
      ProgramDal.getMarketplaceFilters.mockResolvedValueOnce(mockSearchResult);
      const result = await ProgramService.filterAllPrograms(
        channelPartnerPref,
        filters
      );
      expect(result).toEqual(mockSearchResult);
    });
  });

  describe('getAllPrograms', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should call ProgramDal.getAllPrograms with the correct parameters', async () => {
      const channelPartnerPref = {};

      const pageSize = 2;
      const token = null;
      const filters = {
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
      };

      const mockSearchResult = {};
      ProgramDal.getAllPrograms.mockResolvedValueOnce(mockSearchResult);
      await ProgramService.getAllPrograms(
        channelPartnerPref,
        pageSize,
        token,
        filters
      );
      expect(ProgramDal.getAllPrograms).toHaveBeenCalledWith(
        channelPartnerPref,
        pageSize,
        token,
        filters
      );
    });

    it('should return the result from ProgramDal.getAllPrograms', async () => {
      const channelPartnerPref = {};
      const pageSize = 2;
      const token = null;
      const filters = {
        country: ['India', 'Malaysia'],
        impactArea: [],
        outcome: [],
        subImpactArea: [],
        beneficiaryType: [],
        program: ['Quality Education for Refugees'],
        organisation: [],
        portfolio: [],
        month: null,
      };
      const mockSearchResult = {};
      ProgramDal.getAllPrograms.mockResolvedValueOnce(mockSearchResult);
      const result = await ProgramService.getAllPrograms(
        channelPartnerPref,
        pageSize,
        token,
        filters
      );
      expect(result).toEqual(mockSearchResult);
    });
  });

  describe('listOrganisationPrograms', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should call ProgramDal.listOrganisationPrograms with the correct parameters', async () => {
      const pageSize = 5;
      const token = '';

      const organisationId =
        'aWdwX2FwcHNfZGIub3JnYW5pemF0aW9ucy5vcmdhbml6YXRpb25pZDMxMTg5NA==';

      ProgramDal.listOrganisationPrograms.mockResolvedValueOnce([]);
      await ProgramService.listOrganisationPrograms({
        pageSize,
        token,
        organisationId,
      });
      expect(ProgramDal.listOrganisationPrograms).toHaveBeenCalledWith({
        pageSize,
        token,
        organisationId,
      });
    });

    it('should return the result from ProgramDal.listOrganisationPrograms', async () => {
      const pageSize = 2;
      const token = '';

      const organisationId =
        'aWdwX2FwcHNfZGIub3JnYW5pemF0aW9ucy5vcmdhbml6YXRpb25pZDMxMTg5NA==';

      ProgramDal.listOrganisationPrograms.mockResolvedValueOnce([]);
      const result = await ProgramService.listOrganisationPrograms({
        pageSize,
        token,
        organisationId,
      });
      expect(result).toEqual([]);
    });
  });
});
