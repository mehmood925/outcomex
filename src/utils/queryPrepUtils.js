function applyMonthAndWeekFiltersParametersByOrganisationId(query, filters) {
  const parameters = [];
  if (filters.organisationId) {
    parameters.push({
      name: `@organisation_id`,
      value: filters.organisationId,
    });
  }
  if (filters.month && filters.month > 0) {
    const nDate = new Date();
    nDate.setMonth(nDate.getMonth() - filters.month);

    parameters.push({
      name: `@startDate`,
      value: nDate.toISOString(),
    });
    query += ` AND purchases.date >= @startDate  `;
  } else if (filters.week) {
    const nDate = new Date();
    nDate.setDate(nDate.getDate() - 7);

    parameters.push({
      name: `@startDate`,
      value: nDate.toISOString(),
    });
    query += ` AND purchases.date >= @startDate  `;
  } else {
    const nDate = new Date();
    nDate.setMonth(nDate.getMonth() - 12);

    parameters.push({
      name: `@startDate`,
      value: nDate.toISOString(),
    });
    query += ` AND purchases.date >= @startDate  `;
  }

  return { query, parameters };
}

function applyAllFilterParametersByOrganisationId(query, filters) {
  const parameters = [];
  if (filters.organisationId) {
    parameters.push({
      name: `@organisation_id`,
      value: filters.organisationId,
    });
  }
  if (filters.beneficiaryType && filters.beneficiaryType.length > 0) {
    parameters.push({
      name: `@beneficiaryType`,
      value: filters.beneficiaryType,
    });

    const beneficiaryTypeInClause = filters.beneficiaryType
      .map((type, index) => `@beneficiaryType${index}`)
      .join(', ');
    query += ` AND program.beneficiary_type IN (${beneficiaryTypeInClause}) `;
    filters.beneficiaryType.forEach((type, index) => {
      parameters.push({
        name: `@beneficiaryType${index}`,
        value: type,
      });
    });
  }
  if (filters.portfolio && filters.portfolio.length > 0) {
    query += ` AND (`;
    const index = filters.portfolio.length;
    filters.portfolio.forEach((eachPortfolioId, i) => {
      const currentIndex = index - i;
      parameters.push({
        name: `@portfolio${currentIndex}`,
        value: eachPortfolioId,
      });
      query +=
        currentIndex === 1
          ? ` ARRAY_CONTAINS(program.portfolio, @portfolio${currentIndex}, true) `
          : ` ARRAY_CONTAINS(program.portfolio, @portfolio${currentIndex}, true) OR`;
    });
    query += `)`;
  }

  if (filters.ageCategory) {
    parameters.push({
      name: `@ageCategory`,
      value: { key: filters.ageCategory },
    });
    query += ` AND ARRAY_CONTAINS(program.beneficiary_age_percentage, @ageCategory, true) `;
  }
  if (filters.genderCategory) {
    parameters.push({
      name: `@genderCategory`,
      value: { key: filters.genderCategory },
    });
    query += ` AND ARRAY_CONTAINS(program.beneficiary_gender_percentage, @genderCategory, true) `;
  }
  if (filters.additionalCategory) {
    parameters.push({
      name: `@additionalCategory`,
      value: { key: filters.additionalCategory },
    });
    query += ` AND ARRAY_CONTAINS(program.beneficiary_other_percentage, @additionalCategory, true) `;
  }
  if (filters.impactArea && filters.impactArea.length > 0) {
    parameters.push({
      name: `@impactAreas`,
      value: filters.impactArea,
    });

    const impactAreaInClause = filters.impactArea
      .map((area, index) => `@impactArea${index}`)
      .join(', ');
    query += ` AND program.program_primary_impact_area IN (${impactAreaInClause}) `;
    filters.impactArea.forEach((area, index) => {
      parameters.push({
        name: `@impactArea${index}`,
        value: area,
      });
    });
  }
  if (filters.outcomeType) {
    parameters.push({
      name: `@outcomeType`,
      value: filters.outcomeType,
    });
    query += ` AND program.program_primary_outcome_name = @outcomeType `;
  }

  if (filters.location) {
    parameters.push({
      name: `@location`,
      value: { country: filters.location },
    });
    query += ` AND ARRAY_CONTAINS(program.location,@location, true) `;
  }

  if (filters.footprint) {
    parameters.push({
      name: `@footprint`,
      value: filters.footprint,
    });
    query += ` AND program.producer_organisation.footprint = @footprint `;
  }

  if (filters.programId) {
    parameters.push({
      name: `@programId`,
      value: filters.programId,
    });
    query += ` AND program.id = @programId `;
  }

  if (filters.month && filters.month > 0) {
    const nMonthsAgo = new Date();
    nMonthsAgo.setMonth(nMonthsAgo.getMonth() - filters.month);
    parameters.push({
      name: `@startDate`,
      value: nMonthsAgo.toISOString(),
    });
    query += ` AND purchases.date >= @startDate  `;
  }
  if (filters.minRevenue !== null && filters.maxRevenue) {
    parameters.push({
      name: `@minRevenue`,
      value: filters.minRevenue,
    });
    parameters.push({
      name: `@maxRevenue`,
      value: filters.maxRevenue,
    });
    query += ` AND program.producer_organisation.annual_revenue >= @minRevenue AND 
       program.producer_organisation.annual_revenue <= @maxRevenue`;
  }
  return { query, parameters };
}

function applyFilterForBuyerProgramsIds(query, organisationId, programIds) {
  const parameters = [];
  if (organisationId) {
    parameters.push({
      name: `@organisation_id`,
      value: organisationId,
    });
  }
  if (programIds && programIds.length > 0) {
    const programClause = programIds
      .map((program) => `'${program}'`)
      .join(', ');
    query += ` AND program.id IN (${programClause}) `;
  }

  return { query, parameters };
}

function prepareQueryParameters(pageNumber, pageSize) {
  return [
    {
      name: '@skip',
      value: (pageNumber - 1) * pageSize,
    },
    {
      name: '@pageSize',
      value: pageSize,
    },
  ];
}

module.exports = {
  applyMonthAndWeekFiltersParametersByOrganisationId,
  applyAllFilterParametersByOrganisationId,
  applyFilterForBuyerProgramsIds,
  prepareQueryParameters,
};
