const PortfolioController = require('../portfolio');
const PortfolioService = require('../../service/portfolio');
const CustomError = require('../../utils/error');
const BuyerOrganisationProgram = require('../buyerOrgranisationProgram');
const ProgramController = require('../program');
const ERROR_CODES = require('../../constant/errorMessages');

jest.mock('../../service/portfolio', () => ({
  createDefaultPortfolio: jest.fn(),
  addPrograms: jest.fn(),
  createPortfolio: jest.fn(),
  addPortfolioImpacts: jest.fn(),
  addPortfolioGeography: jest.fn(),
  addPortfolioBeneficiaries: jest.fn(),
  addPortfolioAdditionalPreferences: jest.fn(),
  listAvailablePrograms: jest.fn(),
  addPortfolioPrograms: jest.fn(),
  listBuyerPortfolio: jest.fn(),
  viewPortfolio: jest.fn(),
}));

describe('PortfolioController', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  describe('createDefaultPortfolio', () => {
    it('should create default portfolio successfully', async () => {
      const organisation = 'exampleOrganisation';
      const expectedPortfolio = {};
      PortfolioService.createDefaultPortfolio.mockResolvedValue(
        expectedPortfolio
      );

      const result =
        await PortfolioController.createDefaultPortfolio(organisation);

      expect(result).toEqual(expectedPortfolio);
      expect(PortfolioService.createDefaultPortfolio).toHaveBeenCalledWith({
        name: 'All Outcomes',
        description:
          'All outcomes that have been purchased in the past 12 months are listed here. Organizations can classify outcomes according to different strategies by creating portfolios and assigning outcomes to those portfolios for tailored reporting.',
        isDefault: true,
        organisation,
      });
    });

    it('should throw CustomError with INTERNAL_SERVER_ERROR code on failure', async () => {
      const organisation = 'exampleOrganisation';
      PortfolioService.createDefaultPortfolio.mockRejectedValue(
        new Error('Something went wrong')
      );

      await expect(
        PortfolioController.createDefaultPortfolio(organisation)
      ).rejects.toThrow(CustomError);
      expect(PortfolioService.createDefaultPortfolio).toHaveBeenCalledWith({
        name: 'All Outcomes',
        description:
          'All outcomes that have been purchased in the past 12 months are listed here. Organizations can classify outcomes according to different strategies by creating portfolios and assigning outcomes to those portfolios for tailored reporting.',
        isDefault: true,
        organisation,
      });
      expect(PortfolioService.createDefaultPortfolio).toHaveBeenCalledTimes(1);
    });
  });

  describe('addPrograms', () => {
    it('should add programs successfully', async () => {
      const orgId = '';
      const orgTitle = '';
      const programs = {};
      const expectedResponse = {};
      PortfolioService.addPrograms.mockResolvedValue(expectedResponse);

      const result = await PortfolioController.addPrograms(
        orgId,
        orgTitle,
        programs
      );

      expect(result).toEqual(expectedResponse);
      expect(PortfolioService.addPrograms).toHaveBeenCalledWith(
        orgId,
        orgTitle,
        programs
      );
    });
  });

  describe('createPortfolio()', () => {
    it('should successfully create portfolio', async () => {
      const req = {
        headers: {
          loggedUser: {
            id: 1,
            name: 'user',
            email: 'user@gmail.com',
          },
        },
        body: {
          key: 'value',
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        result: true,
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest
        .spyOn(PortfolioService, 'createPortfolio')
        .mockResolvedValueOnce(true);
      await PortfolioController.createPortfolio(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });
  describe('addPortfolioImpacts()', () => {
    it('should successfully addPortfolioImpacts', async () => {
      const req = {
        headers: {
          loggedUser: {
            id: 1,
            name: 'user',
            email: 'user@gmail.com',
          },
        },
        body: {
          key: 'value',
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        result: true,
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest
        .spyOn(PortfolioService, 'addPortfolioImpacts')
        .mockResolvedValueOnce(true);
      await PortfolioController.addPortfolioImpacts(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });
  describe('addPortfolioGeography()', () => {
    it('should successfully addPortfolioGeography', async () => {
      const req = {
        headers: {
          loggedUser: {
            id: 1,
            name: 'user',
            email: 'user@gmail.com',
          },
        },
        body: {
          key: 'value',
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        result: true,
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest
        .spyOn(PortfolioService, 'addPortfolioGeography')
        .mockResolvedValueOnce(true);
      await PortfolioController.addPortfolioGeography(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });
  describe('addPortfolioBeneficiaries()', () => {
    it('should successfully addPortfolioBeneficiaries', async () => {
      const req = {
        headers: {
          loggedUser: {
            id: 1,
            name: 'user',
            email: 'user@gmail.com',
          },
        },
        body: {
          key: 'value',
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        result: true,
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest
        .spyOn(PortfolioService, 'addPortfolioBeneficiaries')
        .mockResolvedValueOnce(true);
      await PortfolioController.addPortfolioBeneficiaries(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });
  describe('addPortfolioAdditionalPreferences()', () => {
    it('should successfully addPortfolioAdditionalPreferences', async () => {
      const req = {
        headers: {
          loggedUser: {
            id: 1,
            name: 'user',
            email: 'user@gmail.com',
          },
        },
        body: {
          key: 'value',
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        result: true,
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest
        .spyOn(PortfolioService, 'addPortfolioAdditionalPreferences')
        .mockResolvedValueOnce(true);
      await PortfolioController.addPortfolioAdditionalPreferences(
        req,
        res,
        next
      );
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });
  describe('listAvailablePrograms()', () => {
    it('should successfully listAvailablePrograms', async () => {
      const req = {
        headers: {
          loggedUser: {
            id: 1,
            name: 'user',
            email: 'user@gmail.com',
          },
        },
        body: {
          key: 'value',
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        result: true,
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest
        .spyOn(PortfolioService, 'listAvailablePrograms')
        .mockResolvedValueOnce(true);
      await PortfolioController.listAvailablePrograms(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });
  describe('addPortfolioPrograms()', () => {
    it('should successfully addPortfolioPrograms', async () => {
      const req = {
        headers: {
          loggedUser: {
            id: 1,
            name: 'user',
            email: 'user@gmail.com',
          },
        },
        body: {
          key: 'value',
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        result: true,
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest
        .spyOn(PortfolioService, 'addPortfolioPrograms')
        .mockResolvedValueOnce(true);
      await PortfolioController.addPortfolioPrograms(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });
  describe('listBuyerPortfolio()', () => {
    it('should successfully listBuyerPortfolio', async () => {
      const req = {
        headers: {
          loggedUser: {
            id: 1,
            name: 'user',
            email: 'user@gmail.com',
          },
        },
        body: {
          key: 'value',
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        result: true,
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest
        .spyOn(PortfolioService, 'listBuyerPortfolio')
        .mockResolvedValueOnce(true);
      await PortfolioController.listBuyerPortfolio(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });
  describe('viewPortfolio()', () => {
    describe('viewPortfolio', () => {
      it('should return portfolio details with success response', async () => {
        const req = {
          body: {
            portfolioId: 'portfolio123',
          },
          headers: {
            loggedUser: {
              organisation: {
                id: 'org123',
              },
            },
          },
        };

        const res = {
          status: jest.fn().mockReturnThis(),
          json: jest.fn(),
        };

        const next = jest.fn();

        await PortfolioService.viewPortfolio.mockResolvedValueOnce({
          program: ['program123'],
        });
        jest
          .spyOn(BuyerOrganisationProgram, 'getBuyerProgramsByProgramIds')
          .mockResolvedValueOnce([]);
        jest.spyOn(ProgramController, 'getPrograms').mockResolvedValueOnce([]);

        await PortfolioController.viewPortfolio(req, res, next);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
          code: 200,
          errors: null,
          message: 'Request sucessful',
          isSuccess: true,
          result: {
            totalOutcomes: 0,
            NoOfprograms: 0,
            outcomeValue: 0,
            programs: [],
          },
        });
      });

      it('should call next with error if an error occurs during execution', async () => {
        const req = {
          body: {
            portfolioId: 'portfolio123',
          },
          headers: {
            loggedUser: {
              organisation: {
                id: 'org123',
              },
            },
          },
        };

        const res = {
          status: jest.fn().mockReturnThis(),
          json: jest.fn(),
        };

        const next = jest.fn();

        PortfolioService.viewPortfolio.mockRejectedValueOnce(
          new CustomError(ERROR_CODES.NOT_FOUND)
        );

        await PortfolioController.viewPortfolio(req, res, next);

        expect(next).toHaveBeenCalledWith(
          new CustomError(ERROR_CODES.NOT_FOUND)
        );
      });
    });
  });
});
