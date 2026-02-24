const PortfolioService = require('../service/portfolio');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const { responseHandler } = require('../utils/response');
const SUCCESS_CODES = require('../constant/successMessage');
const BuyerOrganisationProgram = require('./buyerOrgranisationProgram');
const ProgramController = require('./program');
const constants = require('../constant/constants');
const {
  sortBuyerOrgProgramsByPurchaseDateDescending,
} = require('../utils/sortingUtil');
const BOPService = require('../service/buyerOrganisationProgram');
const ProgramService = require('../service/program');
const DefaultDataService = require('../service/defaultData');
const { DefaultDataUtils } = require('../utils/defaultDataUtils');

class PortfolioController {
  static async createDefaultPortfolio(params) {
    try {
      const portfolio = {
        name: 'All Outcomes',
        description:
          'All outcomes that have been purchased in the past 12 months are listed here. Organizations can classify outcomes according to different strategies by creating portfolios and assigning outcomes to those portfolios for tailored reporting.',
        isDefault: true,
        organisation: params.organisation,
        created_by: params.user,
        preferred_location: [],
        beneficiary_info: {
          type: [],
          classification: [],
        },
        impact_area_info: [],
        created_at: new Date(),
      };
      const result = await PortfolioService.createDefaultPortfolio(portfolio);
      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async viewPortfolio(req, res, next) {
    try {
      const { portfolioId } = req.body;
      const organisationId = req.headers.loggedUser.organisation.id;
      const portfolio = await PortfolioService.viewPortfolio(
        portfolioId,
        organisationId
      );
      const { program } = portfolio;
      let totalOutcomes = 0;
      let totalSpending = 0;
      if (program && program.length > 0) {
        const buyerPrograms =
          await BuyerOrganisationProgram.getBuyerProgramsByProgramIds(
            program,
            organisationId === constants.ADMIN_ORGANISTAION_ID
              ? portfolio.organisation.id
              : organisationId,
            next
          );
        if (buyerPrograms.length === 0) {
          portfolio.totalOutcomes = totalOutcomes;
          portfolio.NoOfprograms = buyerPrograms.length;
          portfolio.outcomeValue = totalSpending;
          portfolio.program = [];
        } else {
          sortBuyerOrgProgramsByPurchaseDateDescending(buyerPrograms);
          const buyerProgramsIds = buyerPrograms.map(
            (programData) => programData?.id
          );

          buyerPrograms.map((stats) => {
            totalOutcomes += stats?.total_outcome;
            totalSpending += stats?.total_spending;
            return null;
          });
          portfolio.totalOutcomes = totalOutcomes;
          portfolio.NoOfprograms = buyerPrograms.length;
          portfolio.outcomeValue = totalSpending;

          const programs =
            await ProgramController.getPrograms(buyerProgramsIds);
          const finalPrograms = programs.map((programData) => ({
            id: programData.id,
            organisation: programData.organisation,
            title: programData?.title,
            description: programData?.description,
            initial_units: programData?.initial_units,
            program_primary_outcome_name:
              programData?.primary_outcome_info?.program_primary_outcome_name,
            program_primary_outcome_description:
              programData?.primary_outcome_info
                ?.program_primary_outcome_description,
            available_units: programData?.available_units,
            outcomeAchieved: programData?.outcomeAchieved,
            ppo: programData?.ppo,
            location: programData?.location,
            beneficiary_type: programData?.beneficiary_type,
            gallery: programData?.gallery,
          }));

          portfolio.programs = finalPrograms;
          delete portfolio?.program;
        }
      } else {
        portfolio.totalOutcomes = totalOutcomes;
        portfolio.NoOfprograms = 0;
        portfolio.outcomeValue = totalSpending;
        portfolio.program = [];
      }

      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: portfolio,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async addPrograms(orgId, orgTitle, programs) {
    try {
      return await PortfolioService.addPrograms(orgId, orgTitle, programs);
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async findExistingProgramsInPortfolio(orgTitle, programIds) {
    try {
      return await PortfolioService.findExistingProgramsInPortfolio(
        orgTitle,
        programIds
      );
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async createPortfolio(req, res, next) {
    try {
      req.body.loggedUser = req.headers.loggedUser;
      const result = await PortfolioService.createPortfolio(req.body);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async validateDefaultPortfolio(req) {
    const existingPortfolio = await PortfolioService.getByIndex(
      'id',
      req.body.id
    );
    if (existingPortfolio.isDefault) {
      throw new CustomError(ERROR_CODES.DEFAULT_PORTFOLIO_UPDATION);
    }
    return existingPortfolio;
  }

  static async updatePortfolio(req, res, next) {
    try {
      const existingPortfolio =
        await PortfolioController.validateDefaultPortfolio(req);
      const defaultData = await DefaultDataService.getAllDefaultData();
      DefaultDataUtils.checkDefaultData(
        defaultData,
        req.body.beneficiaries,
        req.body.geography,
        req.body.impactAreas
      );
      await PortfolioService.updatePortfolio(req.body);
      if (req.body.programIds) {
        await BuyerOrganisationProgram.updatePortfolioInBuyerOrganisationPrograms(
          req.headers.loggedUser.organisation.id,
          req.body.id,
          existingPortfolio?.program || [],
          req.body.programIds
        );
      }

      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: true,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async addPortfolioImpacts(req, res, next) {
    try {
      req.body.loggedUser = req.headers.loggedUser;
      const defaultData = await DefaultDataService.getAllDefaultData();
      DefaultDataUtils.checkImpactAreaExistence(
        DefaultDataUtils.getDataByKey(
          defaultData,
          constants.IMPACT_AREA_INFO_KEY
        ),
        req.body.impactAreas
      );
      const result = await PortfolioService.addPortfolioImpacts(req.body);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async addPortfolioGeography(req, res, next) {
    try {
      req.body.loggedUser = req.headers.loggedUser;
      const defaultData = await DefaultDataService.getAllDefaultData();
      DefaultDataUtils.checkCountriesExist(
        DefaultDataUtils.getDataByKey(defaultData, constants.COUNTRIES_KEY),
        req.body.geography
      );
      const result = await PortfolioService.addPortfolioGeography(req.body);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async addPortfolioBeneficiaries(req, res, next) {
    try {
      req.body.loggedUser = req.headers.loggedUser;
      const defaultData = await DefaultDataService.getAllDefaultData();
      DefaultDataUtils.checkBeneficiaryDataExists(
        DefaultDataUtils.getDataByKey(
          defaultData,
          constants.BENEFICIARY_INFO_KEY
        ),
        req.body.beneficiaries.type,
        req.body.beneficiaries.classification
      );
      const result = await PortfolioService.addPortfolioBeneficiaries(req.body);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async addPortfolioAdditionalPreferences(req, res, next) {
    try {
      req.body.loggedUser = req.headers.loggedUser;
      const result = await PortfolioService.addPortfolioAdditionalPreferences(
        req.body
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async listAvailablePrograms(req, res, next) {
    try {
      const programs = await PortfolioService.listAvailablePrograms({
        id: req.headers.loggedUser.organisation.id,
      });
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: programs,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async addPortfolioPrograms(req, res, next) {
    try {
      req.body.loggedUser = req.headers.loggedUser;
      const result = await PortfolioService.addPortfolioPrograms(req.body);
      await BuyerOrganisationProgram.addPortfolioToBuyerOrganisationPrograms(
        req.headers.loggedUser.organisation.id,
        req.body.programIds,
        req.body.portfolioId
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async listBuyerPortfolio(req, res, next) {
    try {
      req.body.loggedUser = req.headers.loggedUser;
      let result = await PortfolioService.listBuyerPortfolio(
        req.body.loggedUser.organisation.id
      );
      result = await Promise.all(
        PortfolioController.processSingleBuyerPortfolio(result, req, next)
      );
      result = result.filter((item) => item !== true);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static processSingleBuyerPortfolio(portfolios, req, next) {
    return portfolios.map(async (portfolio) => {
      const { program } = portfolio;
      const totalOutcomes = 0;
      const totalSpending = 0;
      if (program && program.length > 0) {
        const buyerPrograms =
          await BuyerOrganisationProgram.getBuyerProgramsByProgramIds(
            program,
            req.body.loggedUser.organisation.id,
            next
          );
        if (buyerPrograms.length === 0) {
          return PortfolioController.returnNonCalculatedPortfolioData(
            portfolio,
            totalOutcomes,
            buyerPrograms,
            totalSpending
          );
        }
        return PortfolioController.calculateAndReturnProcessedPortfolioData(
          totalOutcomes,
          totalSpending,
          buyerPrograms,
          portfolio
        );
      }
      portfolio.outcomes = totalOutcomes;
      portfolio.programs = 0;
      portfolio.invested = totalSpending;
      delete portfolio.program;
      return portfolio;
    });
  }

  static returnProcessedPortfolioData(
    portfolio,
    totalOutcomes,
    buyerPrograms,
    totalSpending
  ) {
    portfolio.outcomes = totalOutcomes;
    portfolio.programs = buyerPrograms.length;
    portfolio.invested = totalSpending;
    delete portfolio.program;
    return portfolio;
  }

  static performCalculationsOnBuyerPrograms(
    buyerPrograms,
    totalOutcomes,
    totalSpending
  ) {
    buyerPrograms.map((stats) => {
      totalOutcomes += stats?.total_outcome;
      totalSpending += stats?.total_spending;
      return null;
    });
    return { totalOutcomes, totalSpending };
  }

  static async listAllBuyerPortfolios(req, res, next) {
    try {
      let result = await PortfolioService.listAllBuyerPortfolios(req.body.key);
      result = await Promise.all(
        PortfolioController.processPortfolios(result, next)
      );
      result = result.filter((item) => item !== true);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async listAllPortfoliosForCSV(req, res, next) {
    try {
      let result = await PortfolioService.listAllPortfoliosForCSV();
      result = await Promise.all(
        result.map(async (portfolio) => {
          portfolio.portfolio_description ??= ' ';
          portfolio.additional_preference ??= ' ';
          portfolio.preferred_location ??= [];
          portfolio.beneficiary_info ??= [];
          portfolio.impact_area_info ??= [];
          portfolio.focus_area ??= '';
          portfolio.beneficiary_tags = '';
          portfolio.impact_area = '';
          const { program } = portfolio;
          let totalOutcomes = 0;
          let totalSpending = 0;
          portfolio.locations =
            portfolio.preferred_location?.map((item) => ({
              country: item.country,
              regions: item.regions ?? [],
            })) || [];
          portfolio.beneficiary_info?.classification?.forEach((item) => {
            portfolio.beneficiary_tags += `${item} ; `;
          });
          portfolio.impact_area_info?.forEach((impactArea) => {
            portfolio.impact_area += `${impactArea.title} ; `;
            impactArea?.sub_impacts?.forEach((sub) => {
              portfolio.focus_area += `${sub.title} ; `;
            });
          });
          delete portfolio.preferred_location;
          delete portfolio.beneficiary_info;
          delete portfolio.impact_area_info;
          if (program && program.length > 0) {
            const buyerPrograms =
              await BuyerOrganisationProgram.getBuyerProgramsByProgramIds(
                program,
                portfolio.buyer_organisation_id,
                next
              );
            if (buyerPrograms.length === 0) {
              portfolio.no_of_outcomes_included = totalOutcomes;
              portfolio.no_of_programs_included = buyerPrograms.length;
              portfolio.total_value_of_outcomes = totalSpending;
              delete portfolio.program;
              return portfolio;
            }
            buyerPrograms.map((stats) => {
              totalOutcomes += stats?.total_outcome;
              totalSpending += stats?.total_spending;
              return null;
            });
            portfolio.no_of_outcomes_included = totalOutcomes;
            portfolio.no_of_programs_included = buyerPrograms.length;
            portfolio.total_value_of_outcomes = totalSpending;
            delete portfolio.program;
            return portfolio;
          }
          portfolio.no_of_outcomes_included = totalOutcomes;
          portfolio.no_of_programs_included = 0;
          portfolio.total_value_of_outcomes = totalSpending;
          delete portfolio.program;
          return portfolio;
        })
      );
      result = result.filter((item) => item !== true);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static processPortfolios(result, next) {
    return result.map(async (portfolio) => {
      const { program, organisationId } = portfolio;
      const totalOutcomes = 0;
      const totalSpending = 0;
      if (program && program.length > 0 && organisationId) {
        const buyerPrograms =
          await BuyerOrganisationProgram.getBuyerProgramsByProgramIds(
            program,
            organisationId,
            next
          );
        if (buyerPrograms.length === 0) {
          return PortfolioController.returnNonCalculatedPortfolioData(
            portfolio,
            totalOutcomes,
            buyerPrograms,
            totalSpending
          );
        }
        return PortfolioController.calculateAndReturnProcessedPortfolioData(
          totalOutcomes,
          totalSpending,
          buyerPrograms,
          portfolio
        );
      }
      portfolio.outcomes = totalOutcomes;
      portfolio.programs = 0;
      portfolio.invested = totalSpending;
      delete portfolio.program;
      return portfolio;
    });
  }

  static async processSinglePortfolio(params) {
    const { portfolio, BOPObject } = params;
    const result = [];
    const portfolioProgramIds = new Set(portfolio.program.map((p) => p));
    await Promise.all(
      BOPObject.program.map(async (program) => {
        if (portfolioProgramIds.has(program?.id)) {
          const programObj = await ProgramService.getByIndex('id', program?.id);
          let outcomeQualifiers = '';
          programObj?.primary_outcome_info?.program_primary_outcome_qualifier.map(
            (item) => {
              outcomeQualifiers += `${item}; `;
              return true;
            }
          );
          let outcomeCriterias = '';
          programObj?.primary_outcome_info?.program_primary_outcome_criterias.map(
            (item) => {
              outcomeCriterias += `${item}; `;
              return true;
            }
          );
          let secondaryOutcomesStr = '';
          programObj?.secondary_outcome_info.map((item) => {
            secondaryOutcomesStr += `${item.secondary_outcome_name}; `;
            return item.secondary_outcome_name;
          });
          result.push({
            portfolio_id: portfolio?.id,
            portfolio_name: portfolio?.name,
            portfolio_description: portfolio?.description,
            organisation_id: portfolio?.organisation?.id,
            organisation_name: portfolio?.organisation?.title,
            program_id: program?.id,
            program_name: program?.title,
            no_of_outcomes_purchased: program?.total_outcome,
            ppo_in_usd: program?.cpo,
            total_value_purchased: program?.total_spending,
            settlement_date: '',
            portfolios: '',
            scorecard_url: programObj?.scorecard_url,
            program_description: program?.description,
            program_classification:
              programObj?.eligibility_type_info?.program_classification,
            program_beneficiary_type: program?.beneficiary_type,
            primary_outcome: program?.program_primary_outcome_name,
            impact_language:
              programObj?.primary_outcome_info
                ?.program_primary_outcome_impactlanguage,
            outcome_description:
              programObj?.primary_outcome_info
                ?.program_primary_outcome_default_beneficiary_description,
            outcome_qualifier: outcomeQualifiers,
            outcome_criteria: outcomeCriterias,
            reporting_period_start_date:
              program?.program_dates?.program_start_date,
            reporting_period_end_date: program?.program_dates?.program_end_date,
            secondary_outcomes: secondaryOutcomesStr,
            beneficiary_overview: programObj?.beneficiary_overview,
            types_of_evidence: '',
            evidence_score: programObj?.evidence_score,
            rigor: programObj?.rigor_score,
            fit: '',
            validity: programObj?.validity_score,
            program_age_beneficiaries: programObj.beneficiary_age_percentage,
            program_additional_characteristics:
              programObj.beneficiary_other_percentage,
            program_gender_beneficiaries:
              programObj.beneficiary_gender_percentage,
            program_location: programObj.location,
            program_implementation: programObj.activities,
            duration: programObj.duration,
            frequency: programObj.frequency,
            dosage: programObj.dosage,
            intervention_location: programObj.intervention_locale,
            intervention_setting: programObj.physical_settings,
          });
          return true;
        }

        return null;
      })
    );
    return result.filter((res) => res !== null);
  }

  static calculateAndReturnProcessedPortfolioData(
    totalOutcomes,
    totalSpending,
    buyerPrograms,
    portfolio
  ) {
    ({ totalOutcomes, totalSpending } =
      PortfolioController.performCalculationsOnBuyerPrograms(
        buyerPrograms,
        totalOutcomes,
        totalSpending
      ));

    return PortfolioController.returnProcessedPortfolioData(
      portfolio,
      totalOutcomes,
      buyerPrograms,
      totalSpending
    );
  }

  static returnNonCalculatedPortfolioData(
    portfolio,
    totalOutcomes,
    buyerPrograms,
    totalSpending
  ) {
    portfolio.outcomes = totalOutcomes;
    portfolio.programs = buyerPrograms.length;
    portfolio.invested = totalSpending;
    delete portfolio.program;
    return portfolio;
  }

  static async getSinglePortfolioForCSV(req, res, next) {
    try {
      const portfolio = await PortfolioService.getSinglePortfolioForCSV(
        req.query.portfolioId
      );
      const BOPObject = await BOPService.getByIndex(
        'buyer_organisation.id',
        portfolio.organisation.id
      );
      const result = await PortfolioController.processSinglePortfolio({
        portfolio,
        BOPObject,
      });
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }
}

module.exports = PortfolioController;
