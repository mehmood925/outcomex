function filterProgramData(programs) {
  return programs?.items?.map(
    /* eslint-disable camelcase */
    ({
      id,
      title,
      producer_organisation,
      program_primary_outcome_name,
      program_dates,
    }) => ({
      id,
      title,
      producer_organisation,
      program_primary_outcome_name,
      program_dates,
    })
  );
  /* eslint-enable camelcase */
}

function getProgram(program, buyerId, portfolios, orderId) {
  return {
    id: program.id,
    buyer: [
      {
        id: buyerId,
        purchases: [
          {
            no_of_units: program.units_purchased,
            total_cost: program.ppo * program.units_purchased,
            date: new Date().toISOString(),
            orderId,
          },
        ],
        buyer_total_units: program.units_purchased,
        buyer_total_spending: program.ppo * program.units_purchased,
      },
    ],
    total_outcome: program.units_purchased,
    total_spending: program.ppo * program.units_purchased,
    portfolio: portfolios ? [portfolios?.id] : [],
    cpo: program.benchmark.program_cpo,
    title: program.title,
    description: program.description,
    producer_organisation: {
      id: program.organisation.id,
      title: program.organisation.title,
      annual_revenue: program.organisation.annual_revenue,
      footprint: program.organisation.footprint,
      is_deleted: program.organisation.is_deleted,
    },
    channel_partner: {
      id: program.channel_partner,
      name: program.channel_partner.name,
      url: program.channel_partner.url,
      email: program.channel_partner.email,
    },
    program_primary_focus_area:
      program.primary_impact_area_info.program_primary_focus_area,
    program_primary_impact_area:
      program.primary_impact_area_info.program_primary_impact_area,
    secondary_impact_area_name: program.secondary_impact_area_names,
    secondary_focus_area_name: program.secondary_focus_area_names,
    beneficiary_type: program.beneficiary_type,
    beneficiary_age_percentage: program.beneficiary_age_percentage,

    beneficiary_other_percentage: program.beneficiary_other_percentage,
    beneficiary_gender_percentage: program.beneficiary_gender_percentage,
    location: program.location,
    program_primary_outcome_name:
      program.primary_outcome_info?.program_primary_outcome_name,
    program_budget_currency: program.program_budget_currency,
    program_dates: program.program_dates,
  };
}

module.exports = {
  filterProgramData,
  getProgram,
};
