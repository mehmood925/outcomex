const { initializeDatabase } = require('../common/cosmos');
const containers = require('../constant/containers');
const constants = require('../constant/constants');

class PortfolioDal {
  static async getPortfolioContainer() {
    const db = await initializeDatabase();
    const portfolioContainer = db.container(containers.PORTFOLIO);
    return portfolioContainer;
  }

  static async create(document) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const { resource: createdDocument } =
      await portfolioContainer.items.create(document);
    return createdDocument;
  }

  static async addProgramsToPortfolio(orgId, orgTitle, programs) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const query =
      'SELECT * FROM c WHERE c.name = "All Outcomes" AND c.organisation.title = @orgTitle AND c.organisation.is_deleted = false';
    const parameters = [{ name: '@orgTitle', value: orgTitle }];
    const { resources: defaultPortfolio } = await portfolioContainer.items
      .query({ query, parameters })
      .fetchAll();
    let updatedPrograms;
    if (!defaultPortfolio[0]?.program) {
      updatedPrograms = programs;
    } else {
      const existingPrograms = defaultPortfolio[0].program;
      updatedPrograms = [...existingPrograms, ...programs];
    }
    const { resource: updatedPortfolio } =
      await portfolioContainer.items.upsert({
        ...(defaultPortfolio[0] || {
          name: 'All Outcomes',
          organisation: { id: orgId, title: orgTitle, is_deleted: false },
        }),
        program: updatedPrograms,
      });

    return updatedPortfolio;
  }

  static async getPortfoliosByIds(ids) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const portfolioQueryByIds = `
      SELECT c.name, c.id FROM c
      WHERE ARRAY_CONTAINS(@ids, c.id) AND c.organisation.is_deleted = false
    `;
    const querySpec = {
      query: portfolioQueryByIds,
      parameters: [{ name: '@ids', value: ids }],
    };

    const result = await portfolioContainer.items.query(querySpec).fetchAll();
    return result.resources.map((item) => item);
  }

  static async findExistingProgramsInPortfolio(orgTitle, programIds) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const querySpec = {
      query:
        'SELECT * FROM c WHERE c.name = @name AND c.organisation.title = @orgTitle AND c.organisation.is_deleted = false',
      parameters: [
        { name: '@name', value: 'All Outcomes' },
        { name: '@orgTitle', value: orgTitle },
      ],
    };
    const { resources: existingItems } = await portfolioContainer.items
      .query(querySpec)
      .fetchAll();
    const existingProgramIds = [];

    existingItems.forEach((item) => {
      if (item?.program) {
        item.program.forEach((id) => {
          if (programIds.includes(id)) {
            existingProgramIds.push(id);
          }
        });
      }
    });
    return existingProgramIds;
  }

  static async findAllPortfoliosByOrganisationId(organisationId) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const querySpec = {
      query:
        'SELECT * FROM c WHERE c.organisation.id = @orgId AND c.organisation.is_deleted = false',
      parameters: [{ name: '@orgId', value: organisationId }],
    };
    const { resources: existingItems } = await portfolioContainer.items
      .query(querySpec)
      .fetchAll();
    if (existingItems.length === 0) {
      return null;
    }
    return existingItems[0];
  }

  static async findExistingPortfolio(params) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const querySpec = {
      query:
        'SELECT c.portfolio_name FROM c WHERE c.name = @name AND c.organisation.id = @orgId AND c.organisation.is_deleted = false',
      parameters: [
        { name: '@name', value: params.name },
        { name: '@orgId', value: params.organisationId },
      ],
    };
    const { resources: existingItems } = await portfolioContainer.items
      .query(querySpec)
      .fetchAll();
    if (existingItems.length === 0) {
      return null;
    }
    return existingItems[0];
  }

  static async updateAllByPatch(documentId, updateOperations) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const { resource: updatedDoc } = await portfolioContainer
      .item(documentId, documentId)
      .patch(updateOperations);

    return updatedDoc;
  }

  static updateField(path, value, updatedOperations) {
    if (value) {
      updatedOperations.push({
        op: 'set',
        path,
        value,
      });
    }
  }

  static updateAllOperations(data, updatedOperations) {
    PortfolioDal.updateField(
      '/impact_area_info',
      data.impactAreas,
      updatedOperations
    );
    PortfolioDal.updateField(
      '/additional_preference',
      data.additionalPreferences,
      updatedOperations
    );
    PortfolioDal.updateField(
      '/beneficiary_info',
      data.beneficiaries,
      updatedOperations
    );
    PortfolioDal.updateField(
      '/preferred_location',
      data.geography,
      updatedOperations
    );
    PortfolioDal.updateField('/name', data.name, updatedOperations);
    PortfolioDal.updateField(
      '/description',
      data.description,
      updatedOperations
    );
    PortfolioDal.updateField('/program', data.programIds, updatedOperations);
  }

  static async updatePortfolio(data) {
    const updatedOperations = [];
    PortfolioDal.updateAllOperations(data, updatedOperations);
    const updatedDoc = await PortfolioDal.updateAllByPatch(
      data.id,
      updatedOperations
    );
    return updatedDoc;
  }

  static async getByIndex(parameter, value) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const querySpec = {
      query: `SELECT c.name, c.id, c.description, 
      c.organisation, c.impact_area_info, c.preferred_location,
      c.beneficiary_info, c.additional_preference,
      c.program, c.isDefault
       FROM c WHERE c.${parameter} = @key AND c.organisation.is_deleted = false`,
      parameters: [{ name: '@key', value }],
    };
    const { resources } = await portfolioContainer.items
      .query(querySpec)
      .fetchAll();
    return resources;
  }

  static async getDefaultPorfolioByOrgId(orgId) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const querySpec = {
      query: `SELECT *
       FROM c WHERE c.organisation.id = @orgId AND c.isDefault = @default`,
      parameters: [
        { name: '@orgId', value: orgId },
        { name: '@default', value: true },
      ],
    };
    const { resources } = await portfolioContainer.items
      .query(querySpec)
      .fetchAll();
    if (resources.length > 0) return resources[0];
    return null;
  }

  static async findPortfolio(params) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const querySpec = {
      query:
        'SELECT * FROM c WHERE c.id = @id AND c.organisation.is_deleted = false',
      parameters: [{ name: '@id', value: params.portfolioId }],
    };
    const { resources: portfolio } = await portfolioContainer.items
      .query(querySpec)
      .fetchAll();
    if (portfolio.length === 0) {
      return null;
    }
    return portfolio[0];
  }

  static async updatePortfolioRecord(params) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const { resource: updatedDoc } = await portfolioContainer
      .item(params.id)
      .replace(params.portfolio);
    return updatedDoc;
  }

  static async addPortfolioPrograms(params) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const { resource: updatedDoc } = await portfolioContainer
      .item(params.id)
      .replace(params.portfolio);
    return updatedDoc;
  }

  static async listBuyerPortfolio(organisationId) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const querySpec = {
      query:
        'SELECT c.id, c.name, c.program, c.isDefault FROM c WHERE c.organisation.id = @organisationId AND c.organisation.is_deleted = false ORDER BY c.created_at DESC',
      parameters: [{ name: '@organisationId', value: organisationId }],
    };
    const { resources: portfolio } = await portfolioContainer.items
      .query(querySpec)
      .fetchAll();
    return portfolio;
  }

  static async listAllBuyerPortfolios(searchKey) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const parameters = [];
    let query = `SELECT c.id, c.name, c.organisation.id as organisationId, c.organisation.title, c.description, c.program FROM c WHERE c.organisation.is_deleted = false`;
    if (searchKey) {
      query += ` AND (
        CONTAINS(c.name, @wildcard, true)
        OR CONTAINS(c.organisation.title, @wildcard, true))`;
      parameters.push({
        name: '@wildcard',
        value: searchKey,
      });
    }
    query += ` ORDER BY c.created_at DESC`;
    const querySpec = {
      query,
      parameters,
    };
    const { resources: portfolio } = await portfolioContainer.items
      .query(querySpec)
      .fetchAll();
    return portfolio;
  }

  static async listSingleBuyerPortfolio(params) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    let querySpec = {};
    if (
      params.portfolioId === null &&
      params.organisationId !== constants.ADMIN_ORGANISTAION_ID
    ) {
      querySpec = {
        query: `SELECT c.name, c.id, c.description, 
        c.organisation, c.impact_area_info, c.preferred_location,
        c.beneficiary_info, c.additional_preference,
        c.program, c.isDefault
         FROM c WHERE c.isDefault = @default AND c.organisation.id = @orgId AND c.organisation.is_deleted = false`,
        parameters: [
          { name: '@default', value: true },
          { name: '@orgId', value: params.organisationId },
        ],
      };
    } else if (params.organisationId !== constants.ADMIN_ORGANISTAION_ID) {
      querySpec = {
        query: `SELECT c.name, c.id, c.description, 
        c.organisation, c.impact_area_info, c.preferred_location,
        c.beneficiary_info, c.additional_preference,
        c.program, c.isDefault
         FROM c WHERE c.id = @id AND c.organisation.id = @orgId AND c.organisation.is_deleted = false`,
        parameters: [
          { name: '@id', value: params.portfolioId },
          { name: '@orgId', value: params.organisationId },
        ],
      };
    } else {
      querySpec = {
        query: `SELECT c.name, c.id, c.description, 
        c.organisation, c.impact_area_info, c.preferred_location,
        c.beneficiary_info, c.additional_preference,
        c.program, c.isDefault
         FROM c WHERE c.id = @id AND c.organisation.is_deleted = false`,
        parameters: [{ name: '@id', value: params.portfolioId }],
      };
    }
    const { resources: portfolio } = await portfolioContainer.items
      .query(querySpec)
      .fetchAll();
    if (portfolio.length === 0) return null;
    return portfolio[0];
  }

  static async fetchPortfolioTitle(params) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const querySpec = {
      query:
        'SELECT c.name FROM c WHERE c.id = @id AND c.organisation.is_deleted = false',
      parameters: [{ name: '@id', value: params.portfolioId }],
    };
    const { resources: portfolio } = await portfolioContainer.items
      .query(querySpec)
      .fetchAll();
    if (portfolio.length === 0) {
      return null;
    }
    return portfolio[0];
  }

  static async updateDefaultPortfolioPrograms(params) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const updateOperations = [
      {
        op: 'set',
        path: `/program`,
        value: params.program,
      },
    ];
    const { resource: updatedDoc } = await portfolioContainer
      .item(params.id, params.id)
      .patch(updateOperations);
    return updatedDoc;
  }

  static async listAllPortfoliosForCSV() {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const querySpec = {
      query: `SELECT 
        c.id AS portfolio_id,
        c.organisation.title AS buyer_organisation,
        c.organisation.id AS buyer_organisation_id,
        c.name AS portfolio_name,
        c.description AS portfolio_description,
        c.preferred_location,
        c.beneficiary_info,
        c.impact_area_info,
        c.additional_preference,
        c.program FROM c`,
    };
    const result = await portfolioContainer.items.query(querySpec).fetchAll();
    return result.resources;
  }

  static async getSinglePortfolioForCSV(id) {
    const portfolioContainer = await PortfolioDal.getPortfolioContainer();
    const querySpec = {
      query: `SELECT * FROM c WHERE c.id = @id`,
      parameters: [{ name: '@id', value: id }],
    };
    const result = await portfolioContainer.items.query(querySpec).fetchAll();
    return result.resources?.length > 0 ? result.resources[0] : null;
  }
}

module.exports = PortfolioDal;
