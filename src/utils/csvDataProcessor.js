const PortfolioDal = require('../dal/portfolio');
const ProgramDal = require('../dal/program');

const processCsvData = async (params) => {
  const { purchasedPrograms, organisationId, organisationName } = params;
  const response = await Promise.all(
    purchasedPrograms.program.map(async (program) => {
      let portfolios = '';
      await Promise.all(
        program.portfolio.map(async (portfolio) => {
          const { name } = await PortfolioDal.fetchPortfolioTitle({
            portfolioId: portfolio,
          });
          portfolios += `${name}; `;
          return name;
        })
      );
      const pgm = await ProgramDal.findById(program.id);
      let secondaryOutcomesStr = '';
      pgm.secondary_outcome_info.map((item) => {
        secondaryOutcomesStr += `${item.secondary_outcome_name}; `;
        return item.secondary_outcome_name;
      });
      const programBeneficiaries = {
        beneficiary_age_percentage: program.beneficiary_age_percentage,
        beneficiary_other_percentage: program.beneficiary_other_percentage,
        beneficiary_gender_percentage: program.beneficiary_gender_percentage,
      };
      const keys = Object.keys(programBeneficiaries);
      const beneficiaryData = keys.map((beneficiary) =>
        program[`${beneficiary}`].map((bnfcry) => ({
          'Organisation ID': organisationId,
          'Program ID': program.id,
          Type: beneficiary.split('_')[1].toUpperCase(),
          Category: bnfcry.key,
          Perentage: bnfcry.value,
        }))
      );
      const beneficiaries = [];
      beneficiaryData.forEach((item) => {
        item.forEach((itm) => {
          beneficiaries.push(itm);
        });
      });
      const countries = program.location.map((item) => ({
        'Organisation ID': organisationId,
        'Program ID': program.id,
        Country: item.country,
        Region: '',
      }));
      let outcomeQualifiers = '';
      pgm.primary_outcome_info.program_primary_outcome_qualifier.map((item) => {
        outcomeQualifiers += `${item}; `;
        return true;
      });
      let outcomeCriterias = '';
      pgm.primary_outcome_info.program_primary_outcome_criterias.map((item) => {
        outcomeCriterias += `${item}; `;
        return true;
      });
      return {
        overview: {
          'Organisation ID': organisationId,
          'Organisation Name': organisationName,
          'Program ID': pgm?.id ? pgm?.id : '',
          'Program Name': pgm?.title ? pgm?.title : pgm?.title,
          'Number of Outcomes Purchased': program?.total_outcome
            ? program?.total_outcome
            : '',
          'PPO in USD': program?.cpo ? program?.cpo : '',
          'Total Value Purchased': program?.total_spending
            ? program?.total_spending
            : '',
          'Settlement Date': '', // NEED TO FINALISE
          'Portfolio(s)': portfolios ? portfolios.slice(0, -2) : '',
          'Scorecard URL': pgm?.scorecard_url ? pgm?.scorecard_url : '',
          'Program Description': program?.description
            ? program?.description
            : '',
          'Program Classification': pgm?.eligibility_type_info
            ?.program_classification
            ? pgm?.eligibility_type_info?.program_classification
            : '',
          'Program Beneficiary Type': program?.beneficiary_type
            ? program?.beneficiary_type
            : '',
          'Primary Outcome': program?.program_primary_outcome_name
            ? program?.program_primary_outcome_name
            : '',
          'Impact Language': pgm?.primary_outcome_info
            ?.program_primary_outcome_impactlanguage
            ? pgm?.primary_outcome_info?.program_primary_outcome_impactlanguage
            : '',
          'Outcome Description': pgm?.primary_outcome_info
            ?.program_primary_outcome_description
            ? pgm?.primary_outcome_info?.program_primary_outcome_description
            : '',
          'Outcome Qualifier': outcomeQualifiers
            ? outcomeQualifiers.slice(0, -2)
            : '',
          'Outcome Criteria': outcomeCriterias
            ? outcomeCriterias.slice(0, -2)
            : '',
          'Reporting Period Start Date': program?.program_dates
            ?.program_start_date
            ? program?.program_dates?.program_start_date
            : '',
          'Reporting Period End Date': program?.program_dates?.program_end_date
            ? program?.program_dates?.program_end_date
            : '',
          'Secondary Outcomes': secondaryOutcomesStr
            ? secondaryOutcomesStr.slice(0, -2)
            : '',
          'Beneficiary Overview': pgm?.beneficiary_overview
            ? pgm?.beneficiary_overview
            : '',
          'Types of Evidence': '', // NEED TO FINALISE
          'Evidence Score': pgm?.evidence_score ? pgm?.evidence_score : '',
          Rigor: pgm?.rigor_score ? pgm?.rigor_score : '',
          Fit: '', // NEED TO FINALISE
          Validity: pgm?.validity_score ? pgm?.validity_score : '',
        },
        beneficiaries,
        location: countries,
        implementation: {
          'Organisation ID': organisationId,
          'Program ID': program.id,
          'Gene Name # 1': pgm.activities[0].gene_name,
          'Gene Name # 2': pgm.activities[1].gene_name,
          'Gene Name # 3': pgm.activities[2].gene_name,
          'Gene Name # 4': pgm.activities[3].gene_name,
          'Gene Name # 5': pgm.activities[4].gene_name,
          'Implementation # 1': pgm.activities[0].implementation_detail,
          'Implementation # 2': pgm.activities[1].implementation_detail,
          'Implementation # 3': pgm.activities[2].implementation_detail,
          'Implementation # 4': pgm.activities[3].implementation_detail,
          'Implementation # 5': pgm.activities[4].implementation_detail,
          'Intervention Setting': '', // NEED TO FINALISE
          'Intervention Location': '', // NEED TO FINALISE
          'Contact Hours': '', // NEED TO FINALISE
          Duration: pgm.duration,
          Frequency: pgm.frequency,
          Dosage: pgm.dosage,
        },
      };
    })
  );
  return response;
};
module.exports = processCsvData;
