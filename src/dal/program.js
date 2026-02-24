const containers = require('../constant/containers');
const ERROR_CODES = require('../constant/errorMessages');
const CustomError = require('../utils/error');
const { initializeDatabase } = require('../common/cosmos');
const { prepareQueryParameters } = require('../utils/queryPrepUtils');
const OrganisationDal = require('./organisation');
const { BUYER_USER_TYPE, OX_ADMIN_TYPE } = require('../constant/constants');

class ProgramDal {
  static async getProgramContainer() {
    const db = await initializeDatabase();
    const programContainer = db.container(containers.PROGRAM);
    return programContainer;
  }

  static async getSellerProgramsById(programIds, sellerOrganisationId) {
    const stringIds = programIds.map((id) => `'${id}'`).join(', ');
    const programContainer = await ProgramDal.getProgramContainer();
    let query = ProgramDal.getSelectQuery();
    query += `FROM c WHERE c.id IN (${stringIds}) and c.status IN ('listed','expired','delisted') AND c.organisation.is_deleted = false AND c.organisation.id = @sellerOrganisationId`;
    const querySpec = {
      query,
      parameters: [
        { name: '@sellerOrganisationId', value: sellerOrganisationId },
      ],
    };
    const result = await programContainer.items.query(querySpec).fetchAll();
    return result?.resources;
  }

  static async getAnnualTotalNumberOfOutcomesAndTotalValueOfOutcomes() {
    try {
      const querySpec = {
        query: `SELECT SUM(c.initial_units) AS totalNumberOfOutcomes, SUM(c.benchmark.program_cpo) AS totalValueOfOutcomes FROM c 
        WHERE c.program_dates.program_listing_date >= DateTimeAdd("yyyy", -1, GetCurrentDateTime()) AND c.organisation.is_deleted = false`,
      };
      const programContainer = await ProgramDal.getProgramContainer();
      const result = await programContainer.items.query(querySpec).fetchAll();
      return result?.resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_FETCHING_STATS_SELLER_PROGRAMS);
    }
  }

  static async allFiltersAllProgramsAdmin() {
    try {
      const querySpec = {
        query: `SELECT c.id, c.title, c.status, c.producer.name, c.eligibility_type_info.program_type FROM c`,
      };
      const programContainer = await ProgramDal.getProgramContainer();
      const result = await programContainer.items.query(querySpec).fetchAll();
      return result?.resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_FETCHING_ADMIN_PROGRAM_FILTERS);
    }
  }

  static async searchOrFilterOrGetAllProgramsAdmin(
    searchKey,
    pageSize,
    pageNumber,
    filters
  ) {
    let query = `SELECT c.program_dates.program_start_date, c.id, c.title, c.status, c.available_units, c.outcomeAchieved, c.producer.name, c.initial_units, c.eligibility_type_info.program_type 
    FROM c`;

    if (
      searchKey ||
      filters.status ||
      filters.programName ||
      filters.producerName ||
      filters.programType
    ) {
      query += ` WHERE `;
    }

    const parameters = prepareQueryParameters(pageNumber, pageSize);

    query = ProgramDal.updateSearchQueryForSearchKey(
      searchKey,
      parameters,
      query
    );

    query = ProgramDal.updateQueryForFilters(
      filters,
      parameters,
      query,
      searchKey
    );

    query += ProgramDal.updatePageSizeAndPageNumber();
    const querySpec = {
      query,
      parameters,
    };
    const programContainer = await ProgramDal.getProgramContainer();
    const data = await programContainer.items.query(querySpec).fetchAll();
    return {
      result: data ? data.resources : [],
    };
  }

  static getSelectQuery() {
    return `SELECT c.id, c.status, c.program_dates.program_expired_date AS expiration_date, c.benchmark.program_cpo AS ppo, c.title, c.available_units, 
      c.initial_units - c.available_units AS sold_units, c.organisation, c.outcomeAchieved, 
      c.producer, c.location, c.beneficiary_type, c.secondary_outcome_info,
      c.primary_outcome_info, c.gallery, c.program_budget_currency, c.program_focus_area_info,
      c.primary_impact_area_info.program_primary_impact_area, c.secondary_impact_area_names, c.initial_units `;
  }

  static async getAllSimilarPrograms(
    pageSize,
    token,
    filters,
    sellerOrganisationId
  ) {
    try {
      const applyFilters = ProgramDal.getAllApplicableFilters(filters);
      const query = `${ProgramDal.getSelectQuery()}
      FROM c WHERE c.organisation.id != @sellerOrganisationId AND c.organisation.is_deleted = false AND c.status IN ('listed') ${applyFilters()}`;

      const querySpec = {
        query,
        parameters: [
          {
            name: '@sellerOrganisationId',
            value: sellerOrganisationId,
          },
          ...ProgramDal.applyFilterParamters(filters),
        ],
      };
      const continuationToken = token || undefined;
      const programContainer = await ProgramDal.getProgramContainer();
      const data = await programContainer.items
        .query(querySpec, { maxItemCount: pageSize, continuationToken })
        .fetchNext();
      return {
        programs: data ? data.resources : [],
        continuationToken: data?.continuationToken,
      };
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_FETCHING_SIMILAR_SELLER_PROGRAMS);
    }
  }

  static async searchOrFilterOrGetAllOutcomesSeller(
    searchKey,
    pageSize,
    token,
    filters,
    sellerOrganisationId
  ) {
    const programContainer = await ProgramDal.getProgramContainer();
    const faultControlData = await ProgramDal.faultControlOnProgramStatus(
      sellerOrganisationId,
      programContainer
    );

    if (faultControlData?.resources.length > 0) {
      let query = ``;
      const applyFilters = ProgramDal.getAllApplicableOutcomeFilters(filters);
      const queryBase = `${ProgramDal.getSelectQuery()}
    FROM c WHERE c.status NOT IN ('active', 'deactivated') AND c.organisation.id = @sellerOrganisationId AND c.organisation.is_deleted = false ${applyFilters()}`;

      if (searchKey) {
        const searchQueryPart =
          ProgramDal.prepareSearchQueryForSellerOutcomes();
        query = `${queryBase} ${searchQueryPart()}`;
      } else {
        query = queryBase;
      }

      let parametersBag = [];
      if (searchKey) {
        parametersBag = ProgramDal.updateAndReturnSearchParams(
          parametersBag,
          searchKey
        );
      }
      const querySpec = {
        query,
        parameters: [
          ...parametersBag,
          {
            name: '@sellerOrganisationId',
            value: sellerOrganisationId,
          },
          ...ProgramDal.applyOutcomesFilterParamters(filters),
        ],
      };
      const continuationToken = token || undefined;
      const data = await programContainer.items
        .query(querySpec, { maxItemCount: pageSize, continuationToken })
        .fetchNext();
      return {
        programs: data ? data.resources : [],
        continuationToken: data?.continuationToken,
      };
    }
    return {
      programs: [],
    };
  }

  static async faultControlOnProgramStatus(
    sellerOrganisationId,
    programContainer
  ) {
    const querySpecFaultControl = {
      query: `select c.id from c where IS_DEFINED(c.status) AND c.organisation.id = @sellerOrganisationId`,
      parameters: [
        {
          name: '@sellerOrganisationId',
          value: sellerOrganisationId,
        },
      ],
    };
    const faultControlData = await programContainer.items
      .query(querySpecFaultControl)
      .fetchAll();
    return faultControlData;
  }

  static async searchOrFilterOrGetAllProgramsSeller(
    searchKey,
    pageSize,
    token,
    filters,
    sellerOrganisationId
  ) {
    let query = ``;
    const applyFilters = ProgramDal.getAllApplicableFilters(filters);
    const queryBase = `${ProgramDal.getSelectQuery()}
    FROM c WHERE c.organisation.id = @sellerOrganisationId AND c.organisation.is_deleted = false AND c.status IN ('listed') ${applyFilters()}`;

    if (searchKey) {
      const searchQueryPart = ProgramDal.prepareSearchQuery();
      query = `${queryBase} ${searchQueryPart()}`;
    } else {
      query = queryBase;
    }

    let parametersBag = [];
    if (searchKey) {
      parametersBag = ProgramDal.updateAndReturnSearchParams(
        parametersBag,
        searchKey
      );
    }
    const querySpec = {
      query,
      parameters: [
        ...parametersBag,
        {
          name: '@sellerOrganisationId',
          value: sellerOrganisationId,
        },
        ...ProgramDal.applyFilterParamters(filters),
      ],
    };
    const continuationToken = token || undefined;
    const programContainer = await ProgramDal.getProgramContainer();
    const data = await programContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
    return {
      programs: data ? data.resources : [],
      continuationToken: data?.continuationToken,
    };
  }

  static updateQueryForFilters(filters, parameters, baseQuery, searchKey) {
    if (!filters) return baseQuery;
    const filterClauses = ProgramDal.allApplicableFilters(filters, parameters);
    if (filterClauses.length > 0) {
      baseQuery = ProgramDal.andOperatorForSearchKey(searchKey, baseQuery);
      baseQuery += ` ${filterClauses.join(' AND ')}`;
    }
    return baseQuery;
  }

  static andOperatorForSearchKey(searchKey, baseQuery) {
    if (searchKey) {
      baseQuery += ` AND `;
    }
    return baseQuery;
  }

  static allApplicableFilters(filters, parameters) {
    const clauses = [];

    ProgramDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'status',
      '@status',
      'c.status = @status'
    );
    ProgramDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'programName',
      '@programName',
      'c.title = @programName'
    );
    ProgramDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'producerName',
      '@producerName',
      'c.producer.name = @producerName'
    );
    ProgramDal.addFilterClause(
      filters,
      parameters,
      clauses,
      'programType',
      '@programType',
      'c.eligibility_type_info.program_type = @programType'
    );

    return clauses;
  }

  static addFilterClause(
    filters,
    parameters,
    clauses,
    filterProperty,
    paramName,
    clauseTemplate
  ) {
    if (filters?.[filterProperty]) {
      parameters.push({ name: paramName, value: filters[filterProperty] });
      clauses.push(clauseTemplate);
    }
  }

  static getChannelPartnerParamsFilter = (channelPartner) => {
    const beneficiaryTypeParameters = channelPartner.beneficiary_info.map(
      (obj) => ({
        name: `@beneficiaryType_${obj.type.replace(/[()\s\d\-:&',]/g, '')}`,
        value: obj.type,
      })
    );

    const impactAreaParam = channelPartner.impact_area_info.map((obj) => ({
      name: `@impactArea_${obj.title.replace(/[()\s\d\-:&',]/g, '')}`,
      value: obj.title,
    }));

    const listOFList = channelPartner.impact_area_info.map((area) =>
      area.subImpacts.map((focusarea) => focusarea.title)
    );

    const focusAreas = listOFList.flat();

    const focusAreaParam = focusAreas.map((title) => ({
      name: `@focusArea_${title.replace(/[()\s\d\-:&',]/g, '')}`,
      value: title,
    }));
    return {
      beneficiaryTypeParameters,
      impactAreaParam,
      focusAreaParam,
      focusAreas,
    };
  };

  static getChannelPartnerParams = (channelPartner) => {
    const countryParameters = channelPartner.preferred_location.map((obj) => ({
      name: `@country_${obj.country}`,
      value: { country: obj.country },
    }));

    const beneficiaryTypeParameters = channelPartner.beneficiary_info.map(
      (obj) => ({
        name: `@beneficiaryType_${obj.type.replace(/[()\s\d\-:&',]/g, '')}`,
        value: obj.type,
      })
    );

    const impactAreaParam = channelPartner.impact_area_info.map((obj) => ({
      name: `@impactArea_${obj.title.replace(/[()\s\d\-:&',]/g, '')}`,
      value: obj.title,
    }));

    const listOFList = channelPartner.impact_area_info.map((area) =>
      area.subImpacts.map((focusarea) => focusarea.title)
    );

    const focusAreas = listOFList.flat();

    const focusAreaParam = focusAreas.map((title) => ({
      name: `@focusArea_${title.replace(/[()\s\d\-:&',]/g, '')}`,
      value: title,
    }));
    return {
      countryParameters,
      beneficiaryTypeParameters,
      impactAreaParam,
      focusAreaParam,
      focusAreas,
    };
  };

  static getChannelPartnerQuery = (
    channelPartner,
    focusAreas
  ) => ` (${channelPartner.preferred_location.map((obj) => ` ARRAY_CONTAINS(c.location, @country_${obj.country.replace(/[()\s\d\-:&',]/g, '')}, true) `).join(' OR ')}
      OR ${channelPartner.beneficiary_info.map((obj) => `c.beneficiary_type = @beneficiaryType_${obj.type.replace(/\s|\d|-/g, '')}`).join(' OR ')}
      OR ${channelPartner.impact_area_info
        .map(
          (
            obj
          ) => `c.primary_impact_area_info.program_primary_impact_area = @impactArea_${obj.title.replace(/\s/g, '')} 
      OR ARRAY_CONTAINS(c.secondary_impact_area_names, @impactArea_${obj.title.replace(/\s|\d|-/g, '')}, true)`
        )
        .join(' OR ')}
      OR ${focusAreas
        .map(
          (
            title
          ) => `c.primary_impact_area_info.program_primary_focus_area = @focusArea_${title.replace(/\s|\d|-/g, '')} 
      OR ARRAY_CONTAINS(c.secondary_focus_area_names, @focusArea_${title.replace(/\s|\d|-/g, '')}, true)`
        )
        .join(' OR ')}) `;

  static getChannelPartnerQueryFilter = (
    channelPartner,
    focusAreas
  ) => ` (${channelPartner.beneficiary_info.map((obj) => `c.beneficiary_type = @beneficiaryType_${obj.type.replace(/\s|\d|-/g, '')}`).join(' OR ')}
            OR ${channelPartner.impact_area_info
              .map(
                (
                  obj
                ) => `c.primary_impact_area_info.program_primary_impact_area = @impactArea_${obj.title.replace(/\s/g, '')} 
            OR ARRAY_CONTAINS(c.secondary_impact_area_names, @impactArea_${obj.title.replace(/\s|\d|-/g, '')}, true)`
              )
              .join(' OR ')}
            OR ${focusAreas
              .map(
                (
                  title
                ) => `c.primary_impact_area_info.program_primary_focus_area = @focusArea_${title.replace(/\s|\d|-/g, '')} 
            OR ARRAY_CONTAINS(c.secondary_focus_area_names, @focusArea_${title.replace(/\s|\d|-/g, '')}, true)`
              )
              .join(' OR ')}) `;

  static updatePageSizeAndPageNumber() {
    return ` ORDER BY c.program_dates.program_start_date DESC OFFSET @skip LIMIT @pageSize`;
  }

  static updateSearchQueryForSearchKey(
    searchKey,
    parameters,
    searchQueryString
  ) {
    if (searchKey) {
      ProgramDal.pushSearchParameter(parameters, searchKey);
      const searchClauses = ProgramDal.composeSearchClause();
      searchQueryString += `  ${searchClauses}`;
    }
    return searchQueryString;
  }

  static pushSearchParameter(parameters, searchKey) {
    parameters.push({
      name: '@wildcard',
      value: searchKey,
    });
  }

  static composeSearchClause() {
    const searchClauses = [];
    searchClauses.push(`(CONTAINS(c.title, @wildcard, true)
      OR CONTAINS(c.producer.name, @wildcard, true)
      OR CONTAINS(c.eligibility_type_info.program_type, @wildcard, true)
      OR CONTAINS(c.status, @wildcard, true))`);
    return searchClauses;
  }

  static async getAllPrograms(channelPartner, pageSize, token, filters) {
    const {
      beneficiaryTypeParameters,
      impactAreaParam,
      focusAreaParam,
      focusAreas,
    } = ProgramDal.getChannelPartnerParamsFilter(channelPartner);
    const applyFilters = ProgramDal.getAllApplicableFilters(filters);
    const queryString = `
    SELECT c.id, c.title, c.available_units, c.organisation, c.outcomeAchieved, 
    c.producer, c.location, c.beneficiary_type, c.secondary_outcome_info,
    c.primary_outcome_info, c.gallery, c.program_budget_currency, c.program_focus_area_info,
    c.primary_impact_area_info.program_primary_impact_area, c.secondary_impact_area_names, c.initial_units, c.status
      FROM c WHERE 
      c.status IN ('listed') AND c.organisation.is_deleted = false AND 
      ${ProgramDal.getChannelPartnerQueryFilter(channelPartner, focusAreas)}
      ${applyFilters()}
    `;

    const querySpec = {
      query: queryString,
      parameters: [
        ...beneficiaryTypeParameters,
        ...impactAreaParam,
        ...focusAreaParam,
        ...ProgramDal.applyFilterParamters(filters),
      ],
    };

    const continuationToken = token || undefined;
    const programContainer = await ProgramDal.getProgramContainer();
    const result = await programContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();

    const filteredPrograms = result?.resources.filter((program) =>
      program.location.some((loc) =>
        channelPartner.preferred_location.some(
          (preferredLoc) => preferredLoc.country === loc.country
        )
      )
    );

    return {
      items: filteredPrograms,
      nextPageToken: result.continuationToken,
    };
  }

  static applyOutcomesFilterParamters(filters) {
    const parameters = [];

    if (filters?.outcome?.length > 0) {
      filters.outcome.map((title) =>
        parameters.push({
          name: `@outcome_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
          value: title,
        })
      );
    }

    if (filters?.cpo) {
      parameters.push({
        name: `@cpo`,
        value: filters.cpo,
      });
    }

    return parameters;
  }

  static applyFilterParamters(filters) {
    const parameters = [];

    if (filters?.country?.length > 0) {
      filters.country.map((title) =>
        parameters.push({
          name: `@country_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
          value: title,
        })
      );
    }

    if (filters?.outcome?.length > 0) {
      filters.outcome.map((title) =>
        parameters.push({
          name: `@outcome_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
          value: title,
        })
      );
    }

    if (filters?.impactArea?.length > 0) {
      filters.impactArea.map((title) =>
        parameters.push({
          name: `@impactarea_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
          value: title,
        })
      );
    }

    if (filters?.subImpactArea?.length > 0) {
      filters.subImpactArea.map((title) =>
        parameters.push({
          name: `@subimpact_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
          value: title,
        })
      );
    }

    if (filters?.beneficiaryType?.length > 0) {
      filters.beneficiaryType.map((title) =>
        parameters.push({
          name: `@beneficiaryType_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
          value: title,
        })
      );
    }

    if (filters?.program?.length > 0) {
      filters.program.map((title) =>
        parameters.push({
          name: `@program_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
          value: title,
        })
      );
    }

    if (filters?.organisation?.length > 0) {
      filters.organisation.map((title) =>
        parameters.push({
          name: `@organisation_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
          value: title,
        })
      );
    }
    return parameters;
  }

  static getAllApplicableOutcomeFilters(filters) {
    return () => {
      const filterClauses = [];

      if (filters?.outcome?.length > 0) {
        filterClauses.push(`(
          ${filters.outcome
            .map(
              (
                title
              ) => `c.primary_outcome_info.program_primary_outcome_name = @outcome_filter_${title.replace(/[()\s\d\-:&',]/g, '')} 
              OR ARRAY_CONTAINS(c.secondary_outcome_info, {secondary_outcome_name: @outcome_filter_${title.replace(/[()\s\d\-:&',]/g, '')}}, true) `
            )
            .join(' OR ')})`);
      }

      if (filters?.cpo) {
        filterClauses.push(` c.benchmark.program_cpo = @cpo `);
      }

      return filterClauses.length > 0
        ? ` AND (${filterClauses.join(' AND ')})`
        : '';
    };
  }

  static getAllApplicableFilters(filters) {
    return () => {
      const filterClauses = [];

      if (filters?.country?.length > 0) {
        filterClauses.push(`(
          ${filters.country
            .map(
              (title) =>
                ` ARRAY_CONTAINS(c.location, {country: @country_filter_${title.replace(/[()\s\d\-:&',]/g, '')}}, true) `
            )
            .join(' OR ')})`);
      }

      if (filters?.impactArea?.length > 0) {
        filterClauses.push(`(
          ${filters.impactArea
            .map(
              (
                title
              ) => `c.primary_impact_area_info.program_primary_impact_area = @impactarea_filter_${title.replace(/[()\s\d\-:&',]/g, '')} 
              OR ARRAY_CONTAINS(c.secondary_impact_area_names, @impactarea_filter_${title.replace(/[()\s\d\-:&',]/g, '')}, true) `
            )
            .join(' OR ')})`);
      }

      if (filters?.outcome?.length > 0) {
        filterClauses.push(`(
          ${filters.outcome
            .map(
              (
                title
              ) => `c.primary_outcome_info.program_primary_outcome_name = @outcome_filter_${title.replace(/[()\s\d\-:&',]/g, '')} 
              OR ARRAY_CONTAINS(c.secondary_outcome_info, {secondary_outcome_name: @outcome_filter_${title.replace(/[()\s\d\-:&',]/g, '')}}, true) `
            )
            .join(' OR ')})`);
      }

      if (filters?.subImpactArea?.length > 0) {
        filterClauses.push(`(
          ${filters.subImpactArea
            .map(
              (
                title
              ) => `c.primary_impact_area_info.program_primary_focus_area = @subimpact_filter_${title.replace(/[()\s\d\-:&',]/g, '')} 
              OR ARRAY_CONTAINS(c.secondary_focus_area_names, {secondary_focus_area_names: @subimpact_filter_${title.replace(/[()\s\d\-:&',]/g, '')}}, true) `
            )
            .join(' OR ')})`);
      }

      if (filters?.beneficiaryType?.length > 0) {
        filterClauses.push(`(
          ${filters.beneficiaryType
            .map(
              (title) =>
                `c.beneficiary_type = @beneficiaryType_filter_${title.replace(/[()\s\d\-:&',]/g, '')} `
            )
            .join(' OR ')})`);
      }

      if (filters?.program?.length > 0) {
        filterClauses.push(`(
          ${filters.program
            .map(
              (title) =>
                `c.title = @program_filter_${title.replace(/[()\s\d\-:&',]/g, '')} `
            )
            .join(' OR ')})`);
      }

      if (filters?.organisation?.length > 0) {
        filterClauses.push(`(
          ${filters.organisation
            .map(
              (title) =>
                `c.organisation.title = @organisation_filter_${title.replace(/[()\s\d\-:&',]/g, '')} `
            )
            .join(' OR ')})`);
      }

      if (filters?.month) {
        const inputMonths = Math.round(filters.month);
        const currentDate = new Date();
        const startDate = new Date(currentDate);
        startDate.setUTCMonth(startDate.getUTCMonth() - inputMonths);

        filterClauses.push(
          ` c.program_dates.program_start_date >= '${startDate.toISOString()}' `
        );
      }

      return filterClauses.length > 0
        ? ` AND (${filterClauses.join(' AND ')})`
        : '';
    };
  }

  static async getCountriesByCP(channelPartner) {
    const {
      beneficiaryTypeParameters,
      impactAreaParam,
      focusAreaParam,
      focusAreas,
    } = ProgramDal.getChannelPartnerParamsFilter(channelPartner);

    const countriesQuery = `
     SELECT c.location
     FROM c
     WHERE ${ProgramDal.getChannelPartnerQueryFilter(channelPartner, focusAreas)}`;

    const countryquerySpec = {
      query: countriesQuery,
      parameters: [
        ...beneficiaryTypeParameters,
        ...impactAreaParam,
        ...focusAreaParam,
      ],
    };
    const programContainer = await ProgramDal.getProgramContainer();
    const result = await programContainer.items
      .query(countryquerySpec)
      .fetchAll();
    const countrySet = new Set(
      result?.resources.flatMap((obj) =>
        obj.location.map((eachLocation) => eachLocation.country)
      )
    );

    const preferredCountriesSet = new Set(
      channelPartner.preferred_location.map((location) => location.country)
    );

    [...countrySet].filter((country) => !preferredCountriesSet.has(country));

    return [...countrySet];
  }

  static async getOrganisationByFilters(countries) {
    const organisationQuery = `
    SELECT c.organisation.title
    FROM c
    WHERE ${countries.map((country) => `ARRAY_CONTAINS(c.location, @country_filter_${country.replace(/[()\s\d\-:&',]/g, '')}, true)`).join(' OR ')}`;

    const orgQuerySpec = {
      query: organisationQuery,
      parameters: countries.map((title) => ({
        name: `@country_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
        value: { country: title },
      })),
    };
    const programContainer = await ProgramDal.getProgramContainer();
    const result = await programContainer.items.query(orgQuerySpec).fetchAll();
    const titles = result.resources.map((org) => org.title);
    return titles;
  }

  static async getProgramsByFilters(organisations) {
    const parameters = organisations?.map((title) => ({
      name: `@org_filter_${title?.replace(/[()\s\d\-:&',]/g, '')}`,
      value: title,
    }));

    const programQuery = `
    SELECT c.title
    FROM c
    WHERE (${organisations?.map((org) => `c.organisation.title IN (@org_filter_${org?.replace(/[()\s\d\-:&',]/g, '')})`).join(' OR ')})`;

    const progQuerySpec = {
      query: programQuery,
      parameters,
    };

    const programContainer = await ProgramDal.getProgramContainer();
    const result = await programContainer.items.query(progQuerySpec).fetchAll();
    const titles = result.resources.map((org) => org?.title);
    return titles;
  }

  static async getTypeAreaOutcomeByFilters(programs) {
    if (programs.length > 0) {
      const typeAreaOutcomeQuery = `
      SELECT c.primary_impact_area_info.program_primary_impact_area,
      c.beneficiary_type, c.secondary_impact_area_names,
      c.primary_outcome_info.program_primary_outcome_name,
      c.secondary_outcome_info
      FROM c
      WHERE ${programs.map((title) => `c.title IN (@prog_filter_${title.replace(/[()\s\-:&',]/g, '')})`).join(' OR ')}`;

      const querySpec = {
        query: typeAreaOutcomeQuery,
        parameters: programs.map((title) => ({
          name: `@prog_filter_${title.replace(/[()\s\-:&',]/g, '')}`,
          value: title,
        })),
      };
      const programContainer = await ProgramDal.getProgramContainer();
      const result = await programContainer.items.query(querySpec).fetchAll();

      let beneficiaryType = [];
      let impactArea = [];
      let outcome = [];

      result?.resources
        .map((data) => {
          beneficiaryType.push(data.beneficiary_type);
          impactArea.push(data.program_primary_impact_area);
          impactArea.push(...new Set(data.secondary_impact_area_names));
          outcome.push(data.program_primary_outcome_name);
          outcome.push(
            ...new Set(
              data.secondary_outcome_info.map(
                (outcomeData) => outcomeData.secondary_outcome_name
              )
            )
          );

          return null;
        })
        .filter(Boolean);
      beneficiaryType = [...new Set(beneficiaryType)];
      impactArea = [...new Set(impactArea)];
      outcome = [...new Set(outcome)];

      return {
        beneficiaryType,
        impactArea,
        outcome,
      };
    }
    return {
      beneficiaryType: [],
      impactArea: [],
      outcome: [],
    };
  }

  static async getFocusAreaByImpact(area) {
    if (area.length > 0) {
      const focusAreaQuery = `
      SELECT c.secondary_focus_area_names, 
      c.primary_impact_area_info.program_primary_focus_area 
      FROM c 
      WHERE ${area
        .map(
          (
            title
          ) => ` ARRAY_CONTAINS(c.secondary_impact_area_names, @area_filter_${title.replace(/[()\s\d\-:&',]/g, '')}, true) OR
      c.primary_impact_area_info.program_primary_impact_area IN (@area_filter_${title.replace(/[()\s\d\-:&',]/g, '')})`
        )
        .join(' OR ')}`;

      const focusAreaQuerySpec = {
        query: focusAreaQuery,
        parameters: area.map((title) => ({
          name: `@area_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
          value: title,
        })),
      };
      const programContainer = await ProgramDal.getProgramContainer();
      const result = await programContainer.items
        .query(focusAreaQuerySpec)
        .fetchAll();
      const focusArea = [];
      result.resources
        .map((focus) => {
          focusArea.push(...new Set(focus.secondary_focus_area_names));
          focusArea.push(focus.program_primary_focus_area);
          return null;
        })
        .filter(Boolean);
      return [...new Set(focusArea)];
    }
    return [];
  }

  static intersection = (arr1, arr2) =>
    arr2.length === 0 ? arr1 : arr1.filter((value) => arr2.includes(value));

  static async getMarketplaceFilters(channelPartner, filters) {
    const countries = await ProgramDal.getCountriesByCP(channelPartner);
    const filteredCon = ProgramDal.intersection(countries, filters.country);
    const organisations =
      await ProgramDal.getOrganisationByFilters(filteredCon);

    const uniqueSet = new Set(organisations);
    const uniqueOrg = [...uniqueSet];
    const filteredOrg = ProgramDal.intersection(
      uniqueOrg,
      filters.organisation
    );
    const programs = await ProgramDal.getProgramsByFilters(filteredOrg);
    const filteredProg = ProgramDal.intersection(programs, filters.program);
    const obj = await ProgramDal.getTypeAreaOutcomeByFilters(filteredProg);
    const filteredArea = ProgramDal.intersection(
      obj.impactArea,
      filters.impactArea
    );
    const focusArea = await ProgramDal.getFocusAreaByImpact(filteredArea);

    const combinedResult = {
      countries,
      organisations,
      programs,
      ...obj,
      focusArea,
    };
    return combinedResult;
  }

  static async getOutcomesFiltersSeller(sellerOrganisationId) {
    try {
      const programContainer = await ProgramDal.getProgramContainer();
      const faultControlData = await ProgramDal.faultControlOnProgramStatus(
        sellerOrganisationId,
        programContainer
      );
      if (faultControlData?.resources.length > 0) {
        const querySpec = {
          query: `SELECT c.primary_outcome_info.program_primary_outcome_name, 
        secondary_outcome_info.secondary_outcome_name,
        c.benchmark.program_cpo
        FROM c 
        JOIN secondary_outcome_info IN c.secondary_outcome_info
        WHERE c.organisation.id = @sellerOrganisationId AND c.organisation.is_deleted = false AND c.status NOT IN ('active', 'deactivated')`,
          parameters: [
            {
              name: '@sellerOrganisationId',
              value: sellerOrganisationId,
            },
          ],
        };
        const result = await programContainer.items.query(querySpec).fetchAll();
        return result?.resources;
      }
      return [];
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_FETCHING_SELLER_PROGRAM_FILTERS);
    }
  }

  static async getMarketplaceFiltersSeller(sellerOrganisationId) {
    try {
      const programContainer = await ProgramDal.getProgramContainer();
      const querySpec = {
        query: `SELECT location.country,
        c.primary_impact_area_info.program_primary_impact_area, 
        c.secondary_impact_area_names, 
        c.primary_outcome_info.program_primary_outcome_name, 
        secondary_outcome_info.secondary_outcome_name,
        c.primary_impact_area_info.program_primary_focus_area,
        c.secondary_focus_area_names 
        FROM c 
        JOIN location IN c.location 
        JOIN secondary_outcome_info IN c.secondary_outcome_info
        WHERE c.organisation.id = @sellerOrganisationId AND c.organisation.is_deleted = false AND c.status IN('listed') `,
        parameters: [
          {
            name: '@sellerOrganisationId',
            value: sellerOrganisationId,
          },
        ],
      };
      const result = await programContainer.items.query(querySpec).fetchAll();
      return result?.resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_FETCHING_SELLER_PROGRAM_FILTERS);
    }
  }

  static async fetchAllPrograms() {
    const programContainer = await ProgramDal.getProgramContainer();
    const { resources: programDocument } = await programContainer.items
      .readAll()
      .fetchAll();
    return programDocument;
  }

  static async getSingleProgram(params) {
    let querySpec;
    if (params.role === OX_ADMIN_TYPE) {
      querySpec = {
        query: `SELECT * FROM c WHERE (@id = '' OR c.id = @id)`,
        parameters: [
          {
            name: '@id',
            value: params.id || '',
          },
        ],
      };
    } else {
      querySpec = {
        query: `SELECT * FROM c WHERE (@id = '' OR c.id = @id) AND c.organisation.is_deleted = false `,
        parameters: [
          {
            name: '@id',
            value: params.id || '',
          },
        ],
      };
      if (params.role === BUYER_USER_TYPE) {
        querySpec.query += ' AND c.status = @status';
        querySpec.parameters.push({
          name: '@status',
          value: 'listed',
        });
      }
    }
    const programContainer = await ProgramDal.getProgramContainer();
    const result = await programContainer.items.query(querySpec).fetchAll();
    const program = result.resources[0];
    if (!program) {
      return { items: [] };
    }
    program.secondary_focus_area_names = Array.from(
      new Set(program.secondary_focus_area_names)
    );
    program.secondary_impact_area_names = Array.from(
      new Set(program.secondary_impact_area_names)
    );
    const org = await OrganisationDal.getDocById(program?.organisation?.id);
    if (org) {
      program.organisation.annual_revenue = org?.annual_revenue
        ? org?.annual_revenue
        : 0;
      program.organisation.footprint = org?.footprint ? org.footprint : '';
    }
    program.ppo = parseFloat(
      (
        program.program_budget_currency.program_budget / program.initial_units
      ).toFixed(2)
    );
    program.activities.sort((a, b) => a.importance - b.importance);
    return { items: program };
  }

  static async listOrganisationPrograms({ id, pageSize, token, role }) {
    const querySpec = {
      query: `SELECT * FROM c WHERE c.organisation.id = @id AND c.organisation.is_deleted=false`,
      parameters: [
        {
          name: '@id',
          value: id,
        },
      ],
    };
    if (role === BUYER_USER_TYPE) {
      querySpec.query += ' AND c.status = @status';
      querySpec.parameters.push({
        name: '@status',
        value: 'listed',
      });
    }
    const programContainer = await ProgramDal.getProgramContainer();
    const continuationToken = token || undefined;
    const result = await programContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
    return { items: result.resources, nextPageToken: result.continuationToken };
  }

  static async searchPrograms(channelPartner, pageSize, token, key) {
    const {
      focusAreas,
      beneficiaryTypeParameters,
      impactAreaParam,
      focusAreaParam,
    } = ProgramDal.prepareChannelPartnerParams(channelPartner);

    const getChannelPartnerQuery = ProgramDal.prepareChannelPartnerQuery(
      channelPartner,
      focusAreas
    );

    const searchQueryParams = ProgramDal.getSearchParams(key);

    const searchQuery = ProgramDal.prepareSearchQuery();

    const searchQueryString = ProgramDal.buildSearchQuery(
      getChannelPartnerQuery,
      searchQuery
    );

    const searchQuerySpecs = ProgramDal.prepareSearchQuerySpecs(
      searchQueryString,
      beneficiaryTypeParameters,
      impactAreaParam,
      focusAreaParam,
      searchQueryParams
    );

    const continuationToken = token || undefined;

    const result = await ProgramDal.executeSearchQuery(
      searchQuerySpecs,
      pageSize,
      continuationToken
    );

    const filteredPrograms = result?.resources.filter((program) =>
      program.location.some((loc) =>
        channelPartner.preferred_location.some(
          (preferredLoc) => preferredLoc.country === loc.country
        )
      )
    );

    return {
      items: filteredPrograms,
      nextPageToken: result.continuationToken,
    };
  }

  static prepareSearchQuerySpecs(
    searchQueryString,
    beneficiaryTypeParameters,
    impactAreaParam,
    focusAreaParam,
    searchQueryParams
  ) {
    return {
      query: searchQueryString,
      parameters: [
        ...beneficiaryTypeParameters,
        ...impactAreaParam,
        ...focusAreaParam,
        ...searchQueryParams,
      ],
    };
  }

  static getSearchParams(key) {
    const parameters = [];

    parameters.push({
      name: '@wildcard',
      value: key,
    });
    return parameters;
  }

  static updateAndReturnSearchParams(parameters, key) {
    parameters.push({
      name: '@wildcard',
      value: key,
    });
    return parameters;
  }

  static async executeSearchQuery(
    searchQuerySpecs,
    pageSize,
    continuationToken
  ) {
    const programContainer = await ProgramDal.getProgramContainer();
    return programContainer.items
      .query(searchQuerySpecs, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
  }

  static buildSearchQuery(getChannelPartnerQuery, getSearchQuery) {
    return `
    SELECT c.id, c.title, c.available_units, c.organisation, 
    c.producer, c.location, c.beneficiary_type, c.secondary_outcome_info,
    c.primary_outcome_info, c.gallery, c.program_budget_currency, c.program_focus_area_info,
    c.primary_impact_area_info.program_primary_impact_area, c.secondary_impact_area_names, c.initial_units, c.status
    FROM c WHERE 
    c.status IN ('listed') AND c.organisation.is_deleted = false AND 
    ${getChannelPartnerQuery()}
    ${getSearchQuery()}
    `;
  }

  static prepareChannelPartnerQuery(channelPartner, focusAreas) {
    return () => ` (${channelPartner.beneficiary_info.map((obj) => `c.beneficiary_type = @beneficiaryType_${obj.type.replace(/\s|\d|-/g, '')}`).join(' OR ')}
    OR ${channelPartner.impact_area_info
      .map(
        (
          obj
        ) => `c.primary_impact_area_info.program_primary_impact_area = @impactArea_${obj.title.replace(/\s/g, '')} 
    OR ARRAY_CONTAINS(c.secondary_impact_area_names, @impactArea_${obj.title.replace(/\s|\d|-/g, '')}, true)`
      )
      .join(' OR ')}
    OR ${focusAreas
      .map(
        (
          title
        ) => `c.primary_impact_area_info.program_primary_focus_area = @focusArea_${title.replace(/\s|\d|-/g, '')} 
    OR ARRAY_CONTAINS(c.secondary_focus_area_names, @focusArea_${title.replace(/\s|\d|-/g, '')}, true)`
      )
      .join(' OR ')}) `;
  }

  static prepareChannelPartnerParams(channelPartner) {
    const beneficiaryTypeParameters = channelPartner.beneficiary_info.map(
      (obj) => ({
        name: `@beneficiaryType_${obj.type.replace(/[()\s\d\-:&',]/g, '')}`,
        value: obj.type,
      })
    );
    const impactAreaParam = channelPartner.impact_area_info.map((obj) => ({
      name: `@impactArea_${obj.title.replace(/[()\s\d\-:&',]/g, '')}`,
      value: obj.title,
    }));
    const listOFList = channelPartner.impact_area_info.map((area) =>
      area.subImpacts.map((focusarea) => focusarea.title)
    );
    const focusAreas = listOFList.flat();
    const focusAreaParam = focusAreas.map((title) => ({
      name: `@focusArea_${title.replace(/[()\s\d\-:&',]/g, '')}`,
      value: title,
    }));
    return {
      focusAreas,
      beneficiaryTypeParameters,
      impactAreaParam,
      focusAreaParam,
    };
  }

  static prepareSearchQueryForSellerOutcomes() {
    return () => {
      const searchClauses = [];
      searchClauses.push(`CONTAINS(c.id, @wildcard, true)
      OR CONTAINS(c.title, @wildcard, true)
      OR CONTAINS(c.primary_outcome_info.program_primary_outcome_name, @wildcard, true)`);
      return ` AND (${searchClauses.join(' AND ')})`;
    };
  }

  static prepareSearchQuery() {
    return () => {
      const searchClauses = [];

      searchClauses.push(`CONTAINS(c.organisation.title, @wildcard, true)
      OR CONTAINS(c.title, @wildcard, true)
      OR CONTAINS(c.beneficiary_type, @wildcard, true)
      OR CONTAINS(c.primary_outcome_info.program_primary_outcome_name, @wildcard, true)
      OR EXISTS(SELECT VALUE loc FROM loc IN c.location WHERE CONTAINS(loc.country, @wildcard, true))
      OR EXISTS(SELECT VALUE secondary FROM secondary IN c.secondary_outcome_info WHERE CONTAINS(secondary.secondary_outcome_name, @wildcard, true))`);
      return ` AND (${searchClauses.join(' AND ')})`;
    };
  }

  static async validateProgramIds(programIds) {
    const query = {
      query:
        'SELECT c.id FROM c WHERE ARRAY_CONTAINS(@ids, c.id) AND c.organisation.is_deleted = false',
      parameters: [{ name: '@ids', value: programIds }],
    };
    const programContainer = await ProgramDal.getProgramContainer();
    const programs = await programContainer.items.query(query).fetchAll();

    return programs.resources;
  }

  static async update(documentId, updatedDocument) {
    try {
      const programContainer = await ProgramDal.getProgramContainer();
      const { resource: replacedDocument } = await programContainer
        .item(documentId)
        .replace(updatedDocument);
      return replacedDocument;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async updateProgramPlaceOrderOperations(program) {
    try {
      const programContainer = await ProgramDal.getProgramContainer();
      const updateOperations = [
        {
          op: 'set',
          path: `/available_units`,
          value: program.available_units,
        },
        {
          op: 'set',
          path: `/outcomeAchieved`,
          value: program.outcomeAchieved,
        },
      ];
      const { resource: updatedDoc } = await programContainer
        .item(program.id, program.id)
        .patch(updateOperations);
      return updatedDoc;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getOrganisationPrograms(id) {
    const querySpec = {
      query: `SELECT * FROM c WHERE c.organisation.id = @id and c.organisation.is_deleted = false`,
      parameters: [
        {
          name: '@id',
          value: id,
        },
      ],
    };
    const programContainer = await ProgramDal.getProgramContainer();
    const programs = await programContainer.items.query(querySpec).fetchAll();

    return programs.resources;
  }

  static getOrganizationParams = (organisation) => {
    const listOfBeneficiary = organisation?.beneficiary_info?.type?.map(
      (beneficiary) => beneficiary
    );

    const beneficiaryTypeParameters = listOfBeneficiary
      ? listOfBeneficiary?.flat().map((beneficiary) => ({
          name: `@beneficiaryType_${beneficiary.replace(/[()\s\d\-:&',]/g, '')}`,
          value: beneficiary,
        }))
      : [];

    const impactAreaParam = organisation?.impact_area_info?.map((obj) => ({
      name: `@impactArea_${obj.title.replace(/[()\s\d\-:&',]/g, '')}`,
      value: obj.title,
    }));

    const listOFList = organisation?.impact_area_info?.map((area) =>
      area.sub_impacts.map((focusarea) => focusarea.title)
    );

    const focusAreas = listOFList?.flat();

    const focusAreaParam = focusAreas?.map((title) => ({
      name: `@focusArea_${title.replace(/[()\s\d\-:&',]/g, '')}`,
      value: title,
    }));
    return {
      beneficiaryTypeParameters,
      impactAreaParam,
      focusAreaParam,
      focusAreas,
    };
  };

  static async getAllPreferredPrograms(organisation, pageSize, token, filters) {
    const {
      beneficiaryTypeParameters,
      impactAreaParam,
      focusAreaParam,
      focusAreas,
    } = ProgramDal.getOrganizationParams(organisation);

    function applyFilterParameters() {
      const parameters = [];

      if (filters.country.length > 0) {
        filters.country.map((title) =>
          parameters.push({
            name: `@country_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
            value: title,
          })
        );
      }

      if (filters.outcome.length > 0) {
        filters.outcome.map((title) =>
          parameters.push({
            name: `@outcome_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
            value: title,
          })
        );
      }

      if (filters.impactArea.length > 0) {
        filters.impactArea.map((title) =>
          parameters.push({
            name: `@impactarea_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
            value: title,
          })
        );
      }

      if (filters.subImpactArea.length > 0) {
        filters.subImpactArea.map((title) =>
          parameters.push({
            name: `@subimpact_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
            value: title,
          })
        );
      }

      if (filters.beneficiaryType.length > 0) {
        filters.beneficiaryType.map((title) =>
          parameters.push({
            name: `@beneficiaryType_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
            value: title,
          })
        );
      }

      if (filters.program.length > 0) {
        filters.program.map((title) =>
          parameters.push({
            name: `@program_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
            value: title,
          })
        );
      }

      if (filters.organisation.length > 0) {
        filters.organisation.map((title) =>
          parameters.push({
            name: `@organisation_filter_${title.replace(/[()\s\d\-:&',]/g, '')}`,
            value: title,
          })
        );
      }
      return parameters;
    }

    const applyFilters = () => {
      const filterClauses = [];

      if (filters.country.length > 0) {
        filterClauses.push(`(
          ${filters.country
            .map(
              (title) =>
                ` ARRAY_CONTAINS(c.location, {country: @country_filter_${title.replace(/[()\s\d\-:&',]/g, '')}}, true) `
            )
            .join(' OR ')})`);
      }

      if (filters.impactArea.length > 0) {
        filterClauses.push(`(
          ${filters.impactArea
            .map(
              (
                title
              ) => `c.primary_impact_area_info.program_primary_impact_area = @impactarea_filter_${title.replace(/[()\s\d\-:&',]/g, '')} 
              OR ARRAY_CONTAINS(c.secondary_impact_area_names, @impactarea_filter_${title.replace(/[()\s\d\-:&',]/g, '')}, true) `
            )
            .join(' OR ')})`);
      }

      if (filters.outcome.length > 0) {
        filterClauses.push(`(
          ${filters.outcome
            .map(
              (
                title
              ) => `c.primary_outcome_info.program_primary_outcome_name = @outcome_filter_${title.replace(/[()\s\d\-:&',]/g, '')} 
              OR ARRAY_CONTAINS(c.secondary_outcome_info, {secondary_outcome_name: @outcome_filter_${title.replace(/[()\s\d\-:&',]/g, '')}}, true) `
            )
            .join(' OR ')})`);
      }

      if (filters.subImpactArea.length > 0) {
        filterClauses.push(`(
          ${filters.subImpactArea
            .map(
              (
                title
              ) => `c.primary_impact_area_info.program_primary_focus_area = @subimpact_filter_${title.replace(/[()\s\d\-:&',]/g, '')} 
              OR ARRAY_CONTAINS(c.secondary_focus_area_names, {secondary_focus_area_names: @subimpact_filter_${title.replace(/[()\s\d\-:&',]/g, '')}}, true) `
            )
            .join(' OR ')})`);
      }

      if (filters.beneficiaryType.length > 0) {
        filterClauses.push(`(
          ${filters.beneficiaryType
            .map(
              (title) =>
                `c.beneficiary_type = @beneficiaryType_filter_${title.replace(/[()\s\d\-:&',]/g, '')} `
            )
            .join(' OR ')})`);
      }

      if (filters.program.length > 0) {
        filterClauses.push(`(
          ${filters.program
            .map(
              (title) =>
                `c.title = @program_filter_${title.replace(/[()\s\d\-:&',]/g, '')} `
            )
            .join(' OR ')})`);
      }

      if (filters.organisation.length > 0) {
        filterClauses.push(`(
          ${filters.organisation
            .map(
              (title) =>
                `c.organisation.title = @organisation_filter_${title.replace(/[()\s\d\-:&',]/g, '')} `
            )
            .join(' OR ')})`);
      }

      if (filters.month) {
        const inputMonths = Math.round(filters.month);
        const currentDate = new Date();
        const startDate = new Date(currentDate);
        startDate.setUTCMonth(startDate.getUTCMonth() - inputMonths);

        filterClauses.push(
          ` c.program_dates.program_start_date >= '${startDate.toISOString()}' `
        );
      }

      return filterClauses.length > 0
        ? ` AND (${filterClauses.join(' AND ')})`
        : '';
    };

    const sanitizedCountries = organisation?.preferred_location?.map((obj) =>
      obj.country.replace(/[()\s\d\-:&',]/g, '')
    );
    const countryConditions = sanitizedCountries
      ?.map(
        (country) =>
          `ARRAY_CONTAINS(c.location, { "country": "${country}"}, true)`
      )
      .join(' OR ');

    const sanitizedBeneficiaryClassificationDetails =
      organisation?.beneficiary_info?.classification?.map((classification) =>
        classification.replace(/[()\s\d\-:&',]/g, '')
      );
    const beneficiaryAgeConditions = sanitizedBeneficiaryClassificationDetails
      ?.map(
        (key) =>
          `ARRAY_CONTAINS(c.beneficiary_age_percentage, { "key": "${key}" }, true)`
      )
      .join(' OR ');
    const beneficiaryEthnicityConditions =
      sanitizedBeneficiaryClassificationDetails
        ?.map(
          (ethnicity) =>
            `ARRAY_CONTAINS(c.beneficiary_ethnicity_percentage, { "key": "${ethnicity}" }, true)`
        )
        .join(' OR ');
    const beneficiaryOtherConditions = sanitizedBeneficiaryClassificationDetails
      ?.map(
        (key) =>
          `ARRAY_CONTAINS(c.beneficiary_other_percentage, { "key": "${key}" }, true)`
      )
      .join(' OR ');
    const beneficiaryGenderConditions =
      sanitizedBeneficiaryClassificationDetails
        ?.map(
          (gender) =>
            `ARRAY_CONTAINS(c.beneficiary_gender_percentage, { "key": "${gender}" }, true)`
        )
        .join(' OR ');

    const beneficiaryConditions = organisation?.beneficiary_info?.type
      ?.map(
        (obj) =>
          `c.beneficiary_type = @beneficiaryType_${obj.replace(/\s|\d|-/g, '')}`
      )
      .join(' OR ');

    const impactAreaConditions = organisation?.impact_area_info
      ?.map(
        (obj) =>
          `c.primary_impact_area_info.program_primary_impact_area = @impactArea_${obj.title.replace(/\s/g, '')} OR ARRAY_CONTAINS(c.secondary_impact_area_names, @impactArea_${obj.title.replace(/\s|\d|-/g, '')}, true)`
      )
      .join(' OR ');

    const focusAreaConditions = focusAreas
      ?.map(
        (title) =>
          `c.primary_impact_area_info.program_primary_focus_area = @focusArea_${title.replace(/\s|\d|-/g, '')} OR ARRAY_CONTAINS(c.secondary_focus_area_names, @focusArea_${title.replace(/\s|\d|-/g, '')}, true)`
      )
      .join(' OR ');
    /* eslint-disable */
    const queryString = `
    SELECT c.id, c.title, c.available_units, c.organisation, c.outcomeAchieved, 
    c.producer, c.location, c.beneficiary_type, c.secondary_outcome_info,
    c.primary_outcome_info, c.gallery, c.program_budget_currency, c.program_focus_area_info,
    c.primary_impact_area_info.program_primary_impact_area, c.secondary_impact_area_names, c.initial_units
    FROM c WHERE 
    c.status IN ('listed') AND c.organisation.is_deleted = false AND 
    (${countryConditions ? countryConditions : `ARRAY_CONTAINS(c.location, { 'country': ''}, true)`}
      OR 
      (${beneficiaryConditions ? beneficiaryConditions : 'c.beneficiary_type = ""'} OR ${impactAreaConditions ? impactAreaConditions : 'c.primary_impact_area_info.program_primary_impact_area=""'} OR ${focusAreaConditions ? focusAreaConditions : 'c.primary_impact_area_info.program_primary_focus_area=""'}
      OR ${beneficiaryAgeConditions ? beneficiaryAgeConditions : `ARRAY_CONTAINS(c.beneficiary_age_percentage, { "key": "" }, true)`}
      OR ${beneficiaryEthnicityConditions ? beneficiaryEthnicityConditions : `ARRAY_CONTAINS(c.beneficiary_ethnicity_percentage, { "key": "" }, true)`}
      OR ${beneficiaryOtherConditions ? beneficiaryOtherConditions : `ARRAY_CONTAINS(c.beneficiary_other_percentage, { "key": "" }, true)`}
      OR ${beneficiaryGenderConditions ? beneficiaryGenderConditions : `ARRAY_CONTAINS(c.beneficiary_gender_percentage, { "key": "" }, true)`}
    ))
      ${applyFilters()}
  `;

    /* eslint-enable */
    const querySpec = {
      query: queryString,
      parameters: [
        ...beneficiaryTypeParameters,
        ...impactAreaParam,
        ...focusAreaParam,
        ...applyFilterParameters(),
      ],
    };
    const continuationToken = token || undefined;
    const programContainer = await ProgramDal.getProgramContainer();
    const result = await programContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();

    return {
      items: result?.resources,
      nextPageToken: result.continuationToken,
    };
  }

  static async findById(id) {
    try {
      const programContainer = await ProgramDal.getProgramContainer();
      const querySpec = {
        query: `SELECT * FROM c WHERE c.id = @id AND c.organisation.is_deleted = false`,
        parameters: [
          {
            name: '@id',
            value: id,
          },
        ],
      };
      const { resources: document } = await programContainer.items
        .query(querySpec)
        .fetchAll();
      return document[0];
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByIndex(key, value) {
    const programContainer = await ProgramDal.getProgramContainer();
    const querySpec = {
      query: `SELECT * FROM c WHERE c.${key} = @key AND c.organisation.is_deleted = false`,
      parameters: [{ name: '@key', value }],
    };
    const { resources } = await programContainer.items
      .query(querySpec)
      .fetchAll();
    return resources[0] ? resources[0] : null;
  }

  static async getWholeByIndex(key, value) {
    const programContainer = await ProgramDal.getProgramContainer();
    const querySpec = {
      query: `SELECT * FROM c WHERE c.${key} = @key`,
      parameters: [{ name: '@key', value }],
    };
    const { resources } = await programContainer.items
      .query(querySpec)
      .fetchAll();
    return resources[0] ? resources[0] : null;
  }

  static async updateById(id, updateOperations) {
    const programContainer = await ProgramDal.getProgramContainer();
    const { resource: updatedDoc } = await programContainer
      .item(id, id)
      .patch(updateOperations);
    return updatedDoc;
  }

  static async listMatchingAndUnassociatedOutcomes({
    pageSize,
    token,
    programIds,
  }) {
    let querySpec;
    if (programIds.length > 0) {
      const stringIds = programIds.map((id) => `'${id}'`).join(', ');
      querySpec = {
        query: `
        SELECT *
        FROM c
        WHERE NOT IS_DEFINED(c.organisation.id)
        OR IS_NULL(c.organisation)
        OR c.organisation = ""
        OR c.id IN (${stringIds})
      `,
      };
    } else
      querySpec = {
        query: `
      SELECT *
      FROM c
      WHERE NOT IS_DEFINED(c.organisation.id)
      OR IS_NULL(c.organisation)
      OR c.organisation = ""
    `,
      };
    const programContainer = await ProgramDal.getProgramContainer();
    const continuationToken = token || undefined;
    const result = await programContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
    return { items: result.resources, nextPageToken: result.continuationToken };
  }

  static async listSellerOrgOutcomes({
    pageSize,
    continuationToken,
    sellerOrgId,
  }) {
    const querySpec = {
      query: `
      SELECT *
      FROM c
      WHERE c.organisation.id = @id AND c.organisation.is_deleted = false`,
      parameters: [{ name: '@id', value: sellerOrgId }],
    };
    const programContainer = await ProgramDal.getProgramContainer();
    continuationToken = continuationToken || undefined;
    const result = await programContainer.items
      .query(querySpec, { maxItemCount: pageSize, continuationToken })
      .fetchNext();
    return { items: result.resources, nextPageToken: result.continuationToken };
  }

  static async getSellerAllOutcomes(sellerOrganisationId) {
    const query = `SELECT c.id, c.title, c.program_dates.program_expired_date AS expiration_date, c.benchmark.program_cpo AS ppo, c.outcomeAchieved FROM c WHERE c.organisation.id = @sellerOrganisationId AND c.organisation.is_deleted = false`;
    const querySpec = {
      query,
      parameters: [
        {
          name: '@sellerOrganisationId',
          value: sellerOrganisationId,
        },
      ],
    };
    const programContainer = await ProgramDal.getProgramContainer();
    const data = await programContainer.items.query(querySpec).fetchAll();
    return data ? data.resources : [];
  }

  static async getAllExpiredPrograms() {
    const query = `SELECT * FROM c 
    WHERE c.status != 'expired' AND c.organisation.is_deleted = false AND c.program_dates.program_expired_date <= GetCurrentDateTime()`;
    const querySpec = {
      query,
    };
    const programContainer = await ProgramDal.getProgramContainer();
    const { resources } = await programContainer.items
      .query(querySpec)
      .fetchAll();
    return resources;
  }

  static async updateAllExpiredPrograms(preparedData) {
    try {
      const programContainer = await ProgramDal.getProgramContainer();
      await programContainer.items.bulk(preparedData, {
        continueOnError: true,
      });
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_EXPIRING_OUTCOMES);
    }
  }

  static async getAllOutcomesExpiringInEightWeeks() {
    try {
      const programContainer = await ProgramDal.getProgramContainer();
      const eightWeeksFromNow = new Date();
      eightWeeksFromNow.setDate(eightWeeksFromNow.getDate() + 8 * 7);
      const eightWeeksFromNowISO = eightWeeksFromNow.toISOString();
      const querySpec = {
        query: `SELECT * FROM c 
        WHERE c.status != 'expired' 
        AND c.outcomes_expired_notification_sent = @notificationSent
        AND c.program_dates.program_expired_date <= @eightWeeksDate 
        AND c.organisation.is_deleted = false`,
        parameters: [
          {
            name: '@eightWeeksDate',
            value: eightWeeksFromNowISO,
          },
          {
            name: '@notificationSent',
            value: false,
          },
        ],
      };
      const { resources } = await programContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.ERROR_FETCHING_EXPIRED_ORGANISTIONS);
    }
  }
}
module.exports = ProgramDal;
