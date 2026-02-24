const PortfolioService = require('../portfolio');
const PortfolioDal = require('../../dal/portfolio');
const CustomError = require('../../utils/error');
const OrganisationService = require('../organisation');
const ERROR_CODES = require('../../constant/errorMessages');
const ProgramDal = require('../../dal/program');

jest.mock('../../dal/portfolio', () => ({
  create: jest.fn(),
  addProgramsToPortfolio: jest.fn(),
  findExistingPortfolio: jest.fn(),
  findPortfolio: jest.fn(),
  updatePortfolioRecord: jest.fn(),
  listBuyerPortfolio: jest.fn(),
  listSingleBuyerPortfolio: jest.fn(),
}));

jest.mock('../../dal/program', () => ({
  getAvailablePrograms: jest.fn(),
}));

describe('PortfolioService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  describe('createDefaultPortfolio', () => {
    it('should create default portfolio successfully', async () => {
      const req = {};
      const expectedResponse = {};
      PortfolioDal.create.mockResolvedValue(expectedResponse);

      const result = await PortfolioService.createDefaultPortfolio(req);

      expect(result).toEqual(expectedResponse);
      expect(PortfolioDal.create).toHaveBeenCalledWith(req);
    });

    it('should throw CustomError with INTERNAL_SERVER_ERROR code on failure', async () => {
      const req = {};
      PortfolioDal.create.mockRejectedValue(
        new Error('Failed to create default portfolio')
      );

      await expect(
        PortfolioService.createDefaultPortfolio(req)
      ).rejects.toThrow(CustomError);
      expect(PortfolioDal.create).toHaveBeenCalledWith(req);
      expect(PortfolioDal.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('addPrograms', () => {
    it('should add programs successfully', async () => {
      const programs = {};
      const orgId = '1';
      const orgTitle = 'Title';
      const expectedResponse = {};
      PortfolioDal.addProgramsToPortfolio.mockResolvedValue(expectedResponse);
      const result = await PortfolioService.addPrograms(
        orgId,
        orgTitle,
        programs
      );

      expect(result).toEqual(expectedResponse);
      expect(PortfolioDal.addProgramsToPortfolio).toHaveBeenCalledWith(
        orgId,
        orgTitle,
        programs
      );
    });

    it('should throw CustomError with INTERNAL_SERVER_ERROR code on failure', async () => {
      const programs = {};
      const orgId = '1';
      const orgTitle = 'Title';
      PortfolioDal.addProgramsToPortfolio.mockRejectedValue(
        new Error('Failed to add programs')
      );

      await expect(
        PortfolioService.addPrograms(orgId, orgTitle, programs)
      ).rejects.toThrow(CustomError);
      expect(PortfolioDal.addProgramsToPortfolio).toHaveBeenCalledWith(
        orgId,
        orgTitle,
        programs
      );
      expect(PortfolioDal.addProgramsToPortfolio).toHaveBeenCalledTimes(1);
    });
  });

  describe('findExistingPortfolio()', () => {
    it(`should return portfolio`, async () => {
      const resp = true;
      jest
        .spyOn(PortfolioDal, 'findExistingPortfolio')
        .mockResolvedValueOnce(resp);
      const response = await PortfolioService.findExistingPortfolio({});
      expect(response).toEqual(resp);
    });
  });

  describe('createPortfolio()', () => {
    it(`should return error ${ERROR_CODES.RECORD_EXISTS.message}`, async () => {
      jest
        .spyOn(PortfolioService, 'findExistingPortfolio')
        .mockResolvedValueOnce(true);
      const createPortfolioPromise = PortfolioService.createPortfolio({
        loggedUser: {
          organisation: {
            id: 1,
          },
        },
        name: 'portfolio',
      });
      await expect(createPortfolioPromise).rejects.toThrowError(
        new CustomError(ERROR_CODES.RECORD_EXISTS)
      );
    });

    it(`should return create portfolio`, async () => {
      const org = {
        id: 1,
        title: 'org',
        annual_revenue: 10,
        footprint: 'footprint',
      };
      const resp = true;
      jest
        .spyOn(PortfolioService, 'findExistingPortfolio')
        .mockResolvedValueOnce(null);
      jest.spyOn(OrganisationService, 'getByIndex').mockResolvedValueOnce(org);
      jest.spyOn(PortfolioDal, 'create').mockResolvedValueOnce(resp);
      const response = await PortfolioService.createPortfolio({
        loggedUser: {
          organisation: {
            id: 1,
          },
        },
        name: 'portfolio',
      });
      expect(response).toEqual(resp);
    });
  });

  describe('findPortfolio()', () => {
    it(`should return portfolio`, async () => {
      const resp = true;
      jest.spyOn(PortfolioDal, 'findPortfolio').mockResolvedValueOnce(resp);
      const response = await PortfolioService.findPortfolio({});
      expect(response).toEqual(resp);
    });
  });

  describe('addPortfolioImpacts()', () => {
    it(`should return error ${ERROR_CODES.NOT_FOUND.message}`, async () => {
      jest.spyOn(PortfolioService, 'findPortfolio').mockResolvedValueOnce(null);
      const promise = PortfolioService.addPortfolioImpacts({
        loggedUser: {
          email: 'someone@email.com',
          organisation: {
            id: 1,
          },
        },
        portfolioId: 'portfolio',
        impactAreas: [],
      });
      await expect(promise).rejects.toThrowError(
        new CustomError(ERROR_CODES.NOT_FOUND)
      );
    });

    it(`should addPortfolioImpacts`, async () => {
      const portfolio = {
        id: 1,
      };
      const resp = true;
      jest
        .spyOn(PortfolioService, 'findPortfolio')
        .mockResolvedValueOnce(portfolio);
      jest
        .spyOn(PortfolioDal, 'updatePortfolioRecord')
        .mockResolvedValueOnce(resp);
      const response = await PortfolioService.addPortfolioImpacts({
        loggedUser: {
          email: 'someone@email.com',
          organisation: {
            id: 1,
          },
        },
        portfolioId: 'portfolio',
        impactAreas: [],
      });
      expect(response).toEqual(resp);
    });
  });

  describe('addPortfolioGeography()', () => {
    it(`should return error ${ERROR_CODES.NOT_FOUND.message}`, async () => {
      jest.spyOn(PortfolioService, 'findPortfolio').mockResolvedValueOnce(null);
      const promise = PortfolioService.addPortfolioGeography({
        loggedUser: {
          email: 'someone@email.com',
          organisation: {
            id: 1,
          },
        },
        portfolioId: 'portfolio',
        geography: [],
      });
      await expect(promise).rejects.toThrowError(
        new CustomError(ERROR_CODES.NOT_FOUND)
      );
    });

    it(`should addPortfolioGeography`, async () => {
      const portfolio = {
        id: 1,
      };
      const resp = true;
      jest
        .spyOn(PortfolioService, 'findPortfolio')
        .mockResolvedValueOnce(portfolio);
      jest
        .spyOn(PortfolioDal, 'updatePortfolioRecord')
        .mockResolvedValueOnce(resp);
      const response = await PortfolioService.addPortfolioGeography({
        loggedUser: {
          email: 'someone@email.com',
          organisation: {
            id: 1,
          },
        },
        portfolioId: 'portfolio',
        geography: [],
      });
      expect(response).toEqual(resp);
    });
  });

  describe('addPortfolioBeneficiaries()', () => {
    it(`should return error ${ERROR_CODES.NOT_FOUND.message}`, async () => {
      jest.spyOn(PortfolioService, 'findPortfolio').mockResolvedValueOnce(null);
      const promise = PortfolioService.addPortfolioBeneficiaries({
        loggedUser: {
          email: 'someone@email.com',
          organisation: {
            id: 1,
          },
        },
        portfolioId: 'portfolio',
        beneficiaries: [],
      });
      await expect(promise).rejects.toThrowError(
        new CustomError(ERROR_CODES.NOT_FOUND)
      );
    });

    it(`should addPortfolioBeneficiaries`, async () => {
      const portfolio = {
        id: 1,
      };
      const resp = true;
      jest
        .spyOn(PortfolioService, 'findPortfolio')
        .mockResolvedValueOnce(portfolio);
      jest
        .spyOn(PortfolioDal, 'updatePortfolioRecord')
        .mockResolvedValueOnce(resp);
      const response = await PortfolioService.addPortfolioBeneficiaries({
        loggedUser: {
          email: 'someone@email.com',
          organisation: {
            id: 1,
          },
        },
        portfolioId: 'portfolio',
        beneficiaries: [],
      });
      expect(response).toEqual(resp);
    });
  });

  describe('addPortfolioAdditionalPreferences()', () => {
    it(`should return error ${ERROR_CODES.NOT_FOUND.message}`, async () => {
      jest.spyOn(PortfolioService, 'findPortfolio').mockResolvedValueOnce(null);
      const promise = PortfolioService.addPortfolioAdditionalPreferences({
        loggedUser: {
          email: 'someone@email.com',
          organisation: {
            id: 1,
          },
        },
        portfolioId: 'portfolio',
        additionalPreferences: '',
      });
      await expect(promise).rejects.toThrowError(
        new CustomError(ERROR_CODES.NOT_FOUND)
      );
    });

    it(`should addPortfolioAdditionalPreferences`, async () => {
      const portfolio = {
        id: 1,
      };
      const resp = true;
      jest
        .spyOn(PortfolioService, 'findPortfolio')
        .mockResolvedValueOnce(portfolio);
      jest
        .spyOn(PortfolioDal, 'updatePortfolioRecord')
        .mockResolvedValueOnce(resp);
      const response = await PortfolioService.addPortfolioAdditionalPreferences(
        {
          loggedUser: {
            email: 'someone@email.com',
            organisation: {
              id: 1,
            },
          },
          portfolioId: 'portfolio',
          additionalPreferences: '',
        }
      );
      expect(response).toEqual(resp);
    });
  });

  describe('listAvailablePrograms()', () => {
    it(`should listAvailablePrograms`, async () => {
      const resp = true;
      jest
        .spyOn(ProgramDal, 'getAvailablePrograms')
        .mockResolvedValueOnce(resp);
      const response = await PortfolioService.listAvailablePrograms({});
      expect(response).toEqual(resp);
    });
  });

  describe('addPortfolioPrograms()', () => {
    it(`should return error ${ERROR_CODES.NOT_FOUND.message}`, async () => {
      jest.spyOn(PortfolioService, 'findPortfolio').mockResolvedValueOnce(null);
      const promise = PortfolioService.addPortfolioPrograms({
        loggedUser: {
          email: 'someone@email.com',
          organisation: {
            id: 1,
          },
        },
        portfolioId: 'portfolio',
        programIds: [],
      });
      await expect(promise).rejects.toThrowError(
        new CustomError(ERROR_CODES.NOT_FOUND)
      );
    });

    it(`should addPortfolioPrograms`, async () => {
      const portfolio = {
        id: 1,
      };
      const resp = true;
      jest
        .spyOn(PortfolioService, 'findPortfolio')
        .mockResolvedValueOnce(portfolio);
      jest
        .spyOn(PortfolioDal, 'updatePortfolioRecord')
        .mockResolvedValueOnce(resp);
      const response = await PortfolioService.addPortfolioPrograms({
        loggedUser: {
          email: 'someone@email.com',
          organisation: {
            id: 1,
          },
        },
        portfolioId: 'portfolio',
        programIds: [],
      });
      expect(response).toEqual(resp);
    });
  });

  describe('listBuyerPortfolio()', () => {
    it(`should listBuyerPortfolio`, async () => {
      const resp = true;
      jest
        .spyOn(PortfolioDal, 'listBuyerPortfolio')
        .mockResolvedValueOnce(resp);
      const response = await PortfolioService.listBuyerPortfolio({
        loggedUser: {
          email: 'someone@email.com',
          organisation: {
            id: 1,
          },
        },
        portfolioId: 'portfolio',
        additionalPreferences: '',
      });
      expect(response).toEqual(resp);
    });
  });
  describe('viewPortfolio()', () => {
    it(`should return portfolio details with success response`, async () => {
      const resp = true;
      jest
        .spyOn(PortfolioDal, 'listSingleBuyerPortfolio')
        .mockResolvedValueOnce(resp);
      const response = await PortfolioService.viewPortfolio({
        loggedUser: {
          organisation: {
            id: 1,
          },
        },
        portfolioId: '123456',
        additionalPreferences: '',
      });
      expect(response).toEqual(resp);
    });
    it('should throw an error when portfolio is not found', async () => {
      const portfolioId = '123456';
      const organisationId = 'org123';
      PortfolioDal.listSingleBuyerPortfolio = jest
        .fn()
        .mockResolvedValueOnce(null);
      await expect(
        PortfolioService.viewPortfolio(portfolioId, organisationId)
      ).rejects.toThrow();
    });
  });
});
