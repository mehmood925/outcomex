const BuyerOrgProgramService = require('../buyerOrganisationProgram');
const BuyerOrganisationDal = require('../../dal/buyerOrganisationProgram');
const PortfolioDal = require('../../dal/portfolio');

jest.mock('../../dal/portfolio');
jest.mock('../../dal/buyerOrganisationProgram');

describe('getBuyerOrganisationPrograms', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call BuyerOrganisationDal.getBuyerOrganisationPrograms with correct filters', async () => {
    const filters = {};
    const mockResult = {};
    BuyerOrganisationDal.getBuyerOrganisationPrograms.mockResolvedValueOnce(
      mockResult
    );
    await BuyerOrgProgramService.getBuyerOrganisationPrograms(filters);
    expect(
      BuyerOrganisationDal.getBuyerOrganisationPrograms
    ).toHaveBeenCalledWith(filters);
  });

  it('should return the result from BuyerOrganisationDal.getBuyerOrganisationPrograms', async () => {
    const filters = {};
    const mockResult = {};

    BuyerOrganisationDal.getBuyerOrganisationPrograms.mockResolvedValueOnce(
      mockResult
    );
    const result =
      await BuyerOrgProgramService.getBuyerOrganisationPrograms(filters);
    await expect(result).toEqual(mockResult);
  });
});

describe('addBuyerProgram', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call BuyerOrganisationDal.create with correct data', async () => {
    const buyerProgram = {};
    BuyerOrganisationDal.create.mockResolvedValueOnce(buyerProgram);
    await BuyerOrgProgramService.addBuyerProgram(buyerProgram);
    expect(BuyerOrganisationDal.create).toHaveBeenCalledWith(buyerProgram);
  });

  it('should return the result from BuyerOrganisationDal.create', async () => {
    const buyerProgram = {};
    BuyerOrganisationDal.create.mockResolvedValueOnce(buyerProgram);
    const result = await BuyerOrgProgramService.addBuyerProgram(buyerProgram);
    await expect(result).toEqual(buyerProgram);
  });
});

describe('deleteBuyerOrgProgram', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call BuyerOrganisationDal.delete with correct data', async () => {
    const id = 'program123';
    BuyerOrganisationDal.deleteBuyerOrgProgram.mockResolvedValueOnce(id);
    await BuyerOrgProgramService.deleteBuyerOrgProgram(id);
    expect(BuyerOrganisationDal.deleteBuyerOrgProgram).toHaveBeenCalledWith(id);
  });

  it('should return the result from BuyerOrganisationDal.delete', async () => {
    const id = 'program123';
    BuyerOrganisationDal.deleteBuyerOrgProgram.mockResolvedValueOnce(id);
    const result = await BuyerOrgProgramService.deleteBuyerOrgProgram(id);
    await expect(result).toEqual(id);
  });
});

describe('getBuyerOrganisationProgramFilter', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it('should return filtered data for a given organization ID', async () => {
    const mockBuyerProg = [
      {
        program: [
          {
            program_primary_impact_area: 'Healthcare',
            beneficiary_type: 'Patients',
            portfolio: [1, 2, 3],
          },
          {
            program_primary_impact_area: 'Education',
            beneficiary_type: 'Students',
            portfolio: [4, 5],
          },
        ],
      },
    ];

    const mockPortfolios = [
      { id: 1, name: 'Portfolio 1' },
      { id: 2, name: 'Portfolio 2' },
      { id: 3, name: 'Portfolio 3' },
      { id: 4, name: 'Portfolio 4' },
      { id: 5, name: 'Portfolio 5' },
    ];
    BuyerOrganisationDal.getBuyerProgramsById.mockResolvedValue(mockBuyerProg);
    PortfolioDal.getPortfoliosByIds.mockResolvedValue(mockPortfolios);

    const result =
      await BuyerOrgProgramService.getBuyerOrganisationProgramFilter(1);

    expect(result).toEqual({
      impactAreas: ['Healthcare', 'Education'],
      beneficiaryTypes: ['Patients', 'Students'],
      portfolio: mockPortfolios,
    });
  });
});
