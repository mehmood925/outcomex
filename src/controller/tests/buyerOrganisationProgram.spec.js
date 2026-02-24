const BuyerOrganisationProgram = require('../buyerOrgranisationProgram');
const BuyerOrgProgramService = require('../../service/buyerOrganisationProgram');

const Reports = require('../reports');
const SUCCESS_CODES = require('../../constant/successMessage');
const CustomError = require('../../utils/error');

const { responseHandler } = require('../../utils/response');
const { filterProgramData } = require('../../helper/programHelper');

jest.mock('../../service/buyerOrganisationProgram');
jest.mock('../reports');
jest.mock('../../utils/response');
jest.mock('../../helper/programHelper', () => ({
  filterProgramData: jest.fn(),
}));
describe('getBuyerOrganisationPrograms', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return expected result on successful execution', async () => {
    const req = {
      body: {
        filters: {
          location: 'India',
          additionalCategory: null,
          ageCategory: 'Adolescents (Secondary)',
          genderCategory: 'Women/Girls',
        },
      },
    };
    const res = {};
    const next = jest.fn();

    const mockResult = {};

    BuyerOrgProgramService.getBuyerOrganisationPrograms.mockResolvedValueOnce(
      mockResult
    );

    const mockReport = {
      key: 'fp',
    };
    Reports.getFootprintPercentageReport.mockReturnValueOnce(mockReport);

    Reports.getGeographicalDistributionReport.mockReturnValueOnce(mockReport);

    Reports.getBeneficiaryReport.mockReturnValueOnce(mockReport);

    Reports.outcomeReport.mockReturnValueOnce(mockReport);

    filterProgramData.mockReturnValueOnce([]);

    responseHandler.mockImplementationOnce(({ response, ...rest }) => {
      expect(response).toBe(res);
      expect(rest).toEqual({
        ...SUCCESS_CODES.DEFAULT,
        result: {},
        isSuccess: true,
      });
    });

    await BuyerOrganisationProgram.getBuyerOrganisationPrograms(req, res, next);

    expect(
      BuyerOrgProgramService.getBuyerOrganisationPrograms
    ).toHaveBeenCalledWith(req.body.filters);
    expect(Reports.getFootprintPercentageReport).toHaveBeenCalledWith(
      mockResult,
      next
    );
    expect(Reports.getGeographicalDistributionReport).toHaveBeenCalledWith(
      mockResult,
      req.body.filters.location,
      next
    );
    expect(Reports.getBeneficiaryReport).toHaveBeenCalledWith(
      mockResult,
      {
        additionalCategory: null,
        ageCategory: 'Adolescents (Secondary)',
        genderCategory: 'Women/Girls',
      },
      next
    );
    expect(Reports.outcomeReport).toHaveBeenCalledWith(
      mockResult,
      req.body.filters.location,
      next
    );
  });

  it('should call next with error on failure', async () => {
    const req = { body: { filters: {} } };
    const res = {};
    const next = jest.fn();

    const mockError = new Error('Test error');
    BuyerOrgProgramService.getBuyerOrganisationPrograms.mockRejectedValueOnce(
      mockError
    );

    await BuyerOrganisationProgram.getBuyerOrganisationPrograms(req, res, next);

    expect(next).toHaveBeenCalledWith(mockError);
    expect(responseHandler).not.toHaveBeenCalled();
  });
});

describe('addBuyerProgram', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should add buyer program successfully', async () => {
    const buyerProgram = {};
    const expectedResult = {};
    BuyerOrgProgramService.addBuyerProgram.mockResolvedValue(expectedResult);
    const result = await BuyerOrganisationProgram.addBuyerProgram(buyerProgram);
    expect(result).toEqual(expectedResult);
    expect(BuyerOrgProgramService.addBuyerProgram).toHaveBeenCalledWith(
      buyerProgram
    );
  });

  it('should throw CustomError with INTERNAL_SERVER_ERROR code on failure', async () => {
    const buyerProgram = {};
    BuyerOrgProgramService.addBuyerProgram.mockRejectedValue(
      new Error('Failed to add buyer program')
    );

    await expect(
      BuyerOrganisationProgram.addBuyerProgram(buyerProgram)
    ).rejects.toThrow(CustomError);
    expect(BuyerOrgProgramService.addBuyerProgram).toHaveBeenCalledWith(
      buyerProgram
    );
    expect(BuyerOrgProgramService.addBuyerProgram).toHaveBeenCalledTimes(1);
  });
});

describe('getBuyerFilter', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should get buyer filter successfully', async () => {
    const req = { query: { organisationId: 'org123' } };
    const expectedResult = {};
    const responseMock = { json: jest.fn() };
    BuyerOrgProgramService.getBuyerOrganisationProgramFilter.mockResolvedValue(
      expectedResult
    );

    await BuyerOrganisationProgram.getBuyerFilter(req, responseMock, jest.fn());
    expect(
      BuyerOrgProgramService.getBuyerOrganisationProgramFilter
    ).toHaveBeenCalledWith('org123');
    expect(responseHandler).toHaveBeenCalledWith({
      response: responseMock,
      ...SUCCESS_CODES.DEFAULT,
      result: expectedResult,
      isSuccess: true,
    });
  });

  it('should call next with error on failure', async () => {
    const req = { query: { organisationId: 'org123' } };
    const error = new Error('Failed to get buyer filter');
    const nextMock = jest.fn();
    BuyerOrgProgramService.getBuyerOrganisationProgramFilter.mockRejectedValue(
      error
    );
    await BuyerOrganisationProgram.getBuyerFilter(req, {}, nextMock);
    expect(
      BuyerOrgProgramService.getBuyerOrganisationProgramFilter
    ).toHaveBeenCalledWith('org123');
    expect(nextMock).toHaveBeenCalledWith(error);
  });
});

describe('getBuyerPrograms', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should get buyer programs successfully', async () => {
    const organisationId = 'org123';
    const expectedResult = {};
    BuyerOrgProgramService.getBuyerPrograms.mockResolvedValue(expectedResult);

    const result =
      await BuyerOrganisationProgram.getBuyerPrograms(organisationId);

    expect(result).toEqual(expectedResult);
    expect(BuyerOrgProgramService.getBuyerPrograms).toHaveBeenCalledWith(
      organisationId
    );
  });

  it('should throw CustomError with INTERNAL_SERVER_ERROR code on failure', async () => {
    const organisationId = 'org123';
    BuyerOrgProgramService.getBuyerPrograms.mockRejectedValue(
      new Error('Failed to get buyer programs')
    );

    await expect(
      BuyerOrganisationProgram.getBuyerPrograms(organisationId)
    ).rejects.toThrow(CustomError);
    expect(BuyerOrgProgramService.getBuyerPrograms).toHaveBeenCalledWith(
      organisationId
    );
    expect(BuyerOrgProgramService.getBuyerPrograms).toHaveBeenCalledTimes(1);
  });
});

describe('deleteBuyerOrgProgram', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should delete buyer organization program successfully', async () => {
    const id = 'program123';
    const expectedResult = {};
    BuyerOrgProgramService.deleteBuyerOrgProgram.mockResolvedValue(
      expectedResult
    );

    const result = await BuyerOrganisationProgram.deleteBuyerOrgProgram(id);

    expect(result).toEqual(expectedResult);
    expect(BuyerOrgProgramService.deleteBuyerOrgProgram).toHaveBeenCalledWith(
      id
    );
  });

  it('should throw CustomError with INTERNAL_SERVER_ERROR code on failure', async () => {
    const id = 'program123';
    BuyerOrgProgramService.deleteBuyerOrgProgram.mockRejectedValue(
      new Error('Failed to delete buyer organization program')
    );

    await expect(
      BuyerOrganisationProgram.deleteBuyerOrgProgram(id)
    ).rejects.toThrow(CustomError);
    expect(BuyerOrgProgramService.deleteBuyerOrgProgram).toHaveBeenCalledWith(
      id
    );
    expect(BuyerOrgProgramService.deleteBuyerOrgProgram).toHaveBeenCalledTimes(
      1
    );
  });
});
