const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const PortfolioDal = require('../dal/portfolio');
const OrganisationService = require('./organisation');
const BuyerOrganisationProgram = require('../dal/buyerOrganisationProgram');
const {
  sortBuyerOrgProgramsByPurchaseDateDescending,
} = require('../utils/sortingUtil');

class PortfolioService {
  static async createDefaultPortfolio(req) {
    try {
      const resp = await PortfolioDal.create(req);
      return resp;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async viewPortfolio(portfolioId, organisationId) {
    const resp = await PortfolioDal.listSingleBuyerPortfolio({
      portfolioId,
      organisationId,
    });
    if (!resp) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }
    return resp;
  }

  static async addPrograms(orgId, orgTitle, programs) {
    try {
      return await PortfolioDal.addProgramsToPortfolio(
        orgId,
        orgTitle,
        programs
      );
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async findExistingProgramsInPortfolio(orgTitle, programIds) {
    try {
      return await PortfolioDal.findExistingProgramsInPortfolio(
        orgTitle,
        programIds
      );
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async createPortfolio(params) {
    /* Find if a portfolio for same organisation exists with this name */
    const existingPortfolio = await this.findExistingPortfolio({
      organisationId: params.loggedUser.organisation.id,
      name: params.name,
    });
    if (existingPortfolio) {
      throw new CustomError(ERROR_CODES.RECORD_EXISTS);
    }
    /* Fetch organisation details for producer annual revenue and footprint data */
    const organisation = await OrganisationService.getByIndex(
      'id',
      params.loggedUser.organisation.id
    );
    let portfolio = {
      isDefault: false,
      name: params.name,
      description: params.description,
      organisation: {
        id: params.loggedUser.organisation.id,
        title: organisation.title,
        is_deleted: organisation.is_deleted,
      },
      created_by: {
        id: params.loggedUser.id,
        name: params.loggedUser.name,
        email: params.loggedUser.email,
      },
      producer_annual_revenue: organisation.annual_revenue
        ? organisation.annual_revenue
        : null,
      producer_footprint: organisation.footprint
        ? organisation.footprint
        : null,
      created_at: Date.now(),
      updated_at: Date.now(),
    };
    portfolio = await PortfolioDal.create(portfolio);
    return portfolio;
  }

  static async findExistingPortfolio(params) {
    const portfolio = await PortfolioDal.findExistingPortfolio(params);
    return portfolio;
  }

  static async updatePortfolio(data) {
    return PortfolioDal.updatePortfolio(data);
  }

  static async getByIndex(parameter, value) {
    try {
      const portfolio = await PortfolioDal.getByIndex(parameter, value);
      if (portfolio.length === 0) {
        throw new CustomError(ERROR_CODES.PORTFOLIO_NOT_FOUND);
      }
      return portfolio[0];
    } catch (error) {
      throw new CustomError(error);
    }
  }

  static async addPortfolioImpacts(params) {
    /* Check if a portfolio for same id exists and is associated with user organisation */
    let portfolio = await this.findPortfolio({
      userEmail: params.loggedUser.email,
      portfolioId: params.portfolioId,
    });
    if (!portfolio) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }
    portfolio.impact_area_info = params.impactAreas;
    portfolio = await PortfolioDal.updatePortfolioRecord({
      id: params.portfolioId,
      portfolio,
    });
    return portfolio;
  }

  static async addPortfolioGeography(params) {
    let portfolio = await this.findPortfolio({
      userEmail: params.loggedUser.email,
      portfolioId: params.portfolioId,
    });
    if (!portfolio) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }
    portfolio.preferred_location = params.geography;
    portfolio = await PortfolioDal.updatePortfolioRecord({
      id: params.portfolioId,
      portfolio,
    });
    return portfolio;
  }

  static async addPortfolioBeneficiaries(params) {
    let portfolio = await this.findPortfolio({
      userEmail: params.loggedUser.email,
      portfolioId: params.portfolioId,
    });
    if (!portfolio) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }
    portfolio.beneficiary_info = params.beneficiaries;
    portfolio = await PortfolioDal.updatePortfolioRecord({
      id: params.portfolioId,
      portfolio,
    });
    return portfolio;
  }

  static async addPortfolioAdditionalPreferences(params) {
    let portfolio = await this.findPortfolio({
      userEmail: params.loggedUser.email,
      portfolioId: params.portfolioId,
    });
    if (!portfolio) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }
    portfolio.additional_preference = params.additionalPreferences;
    portfolio = await PortfolioDal.updatePortfolioRecord({
      id: params.portfolioId,
      portfolio,
    });
    return portfolio;
  }

  static async findPortfolio(params) {
    const portfolio = await PortfolioDal.findPortfolio(params);
    return portfolio;
  }

  static async listAvailablePrograms(params) {
    const programs =
      await BuyerOrganisationProgram.getAvailablePrograms(params);
    if (programs)
      return sortBuyerOrgProgramsByPurchaseDateDescending(programs.program);
    return { program: [] };
  }

  static async addPortfolioPrograms(params) {
    let portfolio = await this.findPortfolio({
      portfolioId: params.portfolioId,
    });
    if (!portfolio) {
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    }
    portfolio.program = params.programIds;
    portfolio = await PortfolioDal.updatePortfolioRecord({
      id: params.portfolioId,
      portfolio,
    });
    return portfolio;
  }

  static async listBuyerPortfolio(organisationId) {
    const portfolio = await PortfolioDal.listBuyerPortfolio(organisationId);
    return portfolio;
  }

  static async listAllBuyerPortfolios(searchKey) {
    const portfolio = await PortfolioDal.listAllBuyerPortfolios(searchKey);
    return portfolio;
  }

  static async getDefaultPorfolioByOrgId(orgId) {
    const portfolio = await PortfolioDal.getDefaultPorfolioByOrgId(orgId);
    return portfolio;
  }

  static async updateDefaultPortfolioPrograms(portfolio) {
    const res = await PortfolioDal.updateDefaultPortfolioPrograms(portfolio);
    return res;
  }

  static async softDeleteOrganisation(portfolioId) {
    try {
      await PortfolioDal.updateAllByPatch(portfolioId, [
        {
          op: 'set',
          path: `/organisation/is_deleted`,
          value: true,
        },
      ]);
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async listAllPortfoliosForCSV() {
    const portfolio = await PortfolioDal.listAllPortfoliosForCSV();
    return portfolio;
  }

  static async getSinglePortfolioForCSV(id) {
    const portfolio = await PortfolioDal.getSinglePortfolioForCSV(id);
    if (!portfolio || !portfolio?.organisation?.id)
      throw new CustomError(ERROR_CODES.NOT_FOUND);
    return portfolio;
  }
}

module.exports = PortfolioService;
