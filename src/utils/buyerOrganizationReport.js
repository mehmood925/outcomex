const BeneficiaryReportUtils = require('./beneficiaryReport');
const FootPrintReportUtils = require('./footprintReport');
const GeographicalReportUtils = require('./geographicalReport');
const OutcomeAndAnnualRevenueReportUtils = require('./outcomeAndAnnualRevenueReport');

function constants() {
  const {
    agePercentageBySpending,
    agePercentageByOutcomes,
    ageBySpending,
    ageByOutcomes,
    genderPercentageBySpending,
    genderPercentageByOutcomes,
    genderBySpending,
    genderByOutcomes,
    characteristicPercentageBySpending,
    characteristicPercentageByOutcomes,
    characteristicBySpending,
    characteristicByOutcomes,
  } = BeneficiaryReportUtils.constants();
  const { footprintSpending, footprintOutcome, footprintProgramsSupported } =
    FootPrintReportUtils.constants();
  const countriesGeographyReport = GeographicalReportUtils.constants();
  const {
    outcomeMapSpending,
    outcomeMapUnits,
    outcomeMapSpendingProgramsSupported,
    outcomeMapUnitsProgramsSupported,
    ranges,
    resultAnnualRevenue,
    organisationsSupported,
    annualRevenueByRanges,
  } = OutcomeAndAnnualRevenueReportUtils.constants();

  return {
    outcomeMapSpending,
    outcomeMapUnits,
    outcomeMapSpendingProgramsSupported,
    outcomeMapUnitsProgramsSupported,
    ranges,
    resultAnnualRevenue,
    organisationsSupported,
    footprintSpending,
    footprintOutcome,
    footprintProgramsSupported,
    countriesGeographyReport,
    agePercentageBySpending,
    agePercentageByOutcomes,
    ageBySpending,
    ageByOutcomes,
    genderPercentageBySpending,
    genderPercentageByOutcomes,
    genderBySpending,
    genderByOutcomes,
    characteristicPercentageBySpending,
    characteristicPercentageByOutcomes,
    characteristicBySpending,
    characteristicByOutcomes,
    annualRevenueByRanges,
  };
}

function lets() {
  const {
    totalOutcomesForBeneficiaryReport,
    totalSpendingsForBeneficiaryReport,
  } = BeneficiaryReportUtils.lets();
  const {
    totalSpendingForFootPrintPercentage,
    totalOutcomesForFootPrintPercentage,
  } = FootPrintReportUtils.lets();
  const {
    overallMinUnitsPurchasedGeographyReport,
    overallMaxUnitsPurchasedGeographyReport,
    overallMinSpendingGeographyReport,
    overallMaxSpendingGeographyReport,
  } = GeographicalReportUtils.lets();
  const {
    totalSpendingAnnualRevenue,
    totalPurchasedAnnualRevenue,
    totalUnitsPurchasedInsights,
    totalSpentInsights,
  } = OutcomeAndAnnualRevenueReportUtils.lets();

  return {
    totalSpendingAnnualRevenue,
    totalPurchasedAnnualRevenue,
    totalUnitsPurchasedInsights,
    totalSpentInsights,
    totalSpendingForFootPrintPercentage,
    totalOutcomesForFootPrintPercentage,
    overallMinUnitsPurchasedGeographyReport,
    overallMaxUnitsPurchasedGeographyReport,
    overallMinSpendingGeographyReport,
    overallMaxSpendingGeographyReport,
    totalOutcomesForBeneficiaryReport,
    totalSpendingsForBeneficiaryReport,
  };
}

function postProcessor(
  outcomeMapSpending,
  outcomeMapUnits,
  outcomeMapSpendingProgramsSupported,
  outcomeMapUnitsProgramsSupported,
  totalSpentInsights,
  organisationsSupported,
  noOfPrograms,
  totalUnitsPurchasedInsights,
  footprintSpending,
  footprintOutcome,
  footprintProgramsSupported,
  totalSpendingForFootPrintPercentage,
  totalOutcomesForFootPrintPercentage,
  location,
  countriesGeographyReport,
  overallMinUnitsPurchasedGeographyReport,
  overallMaxUnitsPurchasedGeographyReport,
  overallMinSpendingGeographyReport,
  overallMaxSpendingGeographyReport,
  agePercentageBySpending,
  agePercentageByOutcomes,
  ageBySpending,
  ageByOutcomes,
  genderPercentageBySpending,
  genderPercentageByOutcomes,
  genderBySpending,
  genderByOutcomes,
  characteristicPercentageBySpending,
  characteristicPercentageByOutcomes,
  characteristicBySpending,
  characteristicByOutcomes,
  totalSpendingsForBeneficiaryReport,
  totalOutcomesForBeneficiaryReport,
  categories,
  ranges,
  annualRevenueByRanges,
  resultAnnualRevenue,
  totalSpendingAnnualRevenue,
  totalPurchasedAnnualRevenue
) {
  const {
    outcomeReportUtilityByOutcomeSpend,
    outcomeReportUtilityByOutcomePurchased,
    outcomeReportUtilityByOutcomeSpendProgramsSupported,
    outcomeReportUtilityByOutcomePurchasedProgramsSupported,
  } = OutcomeAndAnnualRevenueReportUtils.postProcessorOutcome(
    outcomeMapSpending,
    outcomeMapUnits,
    outcomeMapSpendingProgramsSupported,
    outcomeMapUnitsProgramsSupported
  );

  const {
    producerAnnualRevenueBySpend,
    producerAnnualRevenueByOutcomePurchased,
    producerAnnualRevenueAmountSpend,
    producerAnnualRevenueOutcomes,
    producerAnnualRevenueProgramsSupported,
  } = OutcomeAndAnnualRevenueReportUtils.postProcessorAnnualRevenue(
    ranges,
    annualRevenueByRanges,
    resultAnnualRevenue,
    totalSpendingAnnualRevenue,
    totalPurchasedAnnualRevenue
  );

  const buyerInsights = {
    ValueSpentOnOutcomes: parseFloat(totalSpentInsights.toFixed(2)),
    NoOfOrganisationsSupported: organisationsSupported.size,
    NoOfPrograms: noOfPrograms,
    NoOfOutcomesPurchased: totalUnitsPurchasedInsights,
  };

  const {
    footprintSpendingPercentage,
    footprintOutcomePercentage,
    totalFootprintSpending,
    totalFootprintOutcome,
    footPrintProgramsSupported,
  } = FootPrintReportUtils.postProcessor(
    footprintSpending,
    footprintOutcome,
    footprintProgramsSupported,
    totalSpendingForFootPrintPercentage,
    totalOutcomesForFootPrintPercentage
  );

  const countriesReport = GeographicalReportUtils.postProcessor(
    location,
    countriesGeographyReport,
    overallMinUnitsPurchasedGeographyReport,
    overallMaxUnitsPurchasedGeographyReport,
    overallMinSpendingGeographyReport,
    overallMaxSpendingGeographyReport
  );
  const beneficiaryReport = BeneficiaryReportUtils.postProcessor(
    agePercentageBySpending,
    agePercentageByOutcomes,
    ageBySpending,
    ageByOutcomes,
    genderPercentageBySpending,
    genderPercentageByOutcomes,
    genderBySpending,
    genderByOutcomes,
    characteristicPercentageBySpending,
    characteristicPercentageByOutcomes,
    characteristicBySpending,
    characteristicByOutcomes,
    totalSpendingsForBeneficiaryReport,
    totalOutcomesForBeneficiaryReport,
    categories
  );

  return {
    outcomeReportUtilityByOutcomeSpend,
    outcomeReportUtilityByOutcomePurchased,
    outcomeReportUtilityByOutcomeSpendProgramsSupported,
    outcomeReportUtilityByOutcomePurchasedProgramsSupported,
    producerAnnualRevenueBySpend,
    producerAnnualRevenueByOutcomePurchased,
    producerAnnualRevenueAmountSpend,
    producerAnnualRevenueOutcomes,
    producerAnnualRevenueProgramsSupported,
    buyerInsights,
    footprintSpendingPercentage,
    footprintOutcomePercentage,
    totalFootprintSpending,
    totalFootprintOutcome,
    footPrintProgramsSupported,
    countriesReport,
    beneficiaryReport,
  };
}

function processor(
  totalSpendingAnnualRevenue,
  totalPurchasedAnnualRevenue,
  totalUnitsPurchasedInsights,
  totalSpentInsights,
  program,
  outcomeMapSpending,
  outcomeMapUnits,
  outcomeMapSpendingProgramsSupported,
  outcomeMapUnitsProgramsSupported,
  ranges,
  annualRevenueByRanges,
  organisationsSupported,
  location,
  totalSpendingForFootPrintPercentage,
  totalOutcomesForFootPrintPercentage,
  footprintSpending,
  footprintOutcome,
  footprintProgramsSupported,
  overallMinUnitsPurchasedGeographyReport,
  overallMaxUnitsPurchasedGeographyReport,
  overallMinSpendingGeographyReport,
  overallMaxSpendingGeographyReport,
  countriesGeographyReport,
  totalOutcomesForBeneficiaryReport,
  totalSpendingsForBeneficiaryReport,
  agePercentageBySpending,
  agePercentageByOutcomes,
  genderPercentageBySpending,
  genderPercentageByOutcomes,
  characteristicPercentageBySpending,
  characteristicPercentageByOutcomes
) {
  ({
    totalSpendingAnnualRevenue,
    totalPurchasedAnnualRevenue,
    totalUnitsPurchasedInsights,
    totalSpentInsights,
  } = OutcomeAndAnnualRevenueReportUtils.processor(
    program,
    outcomeMapSpending,
    outcomeMapUnits,
    outcomeMapSpendingProgramsSupported,
    outcomeMapUnitsProgramsSupported,
    totalSpendingAnnualRevenue,
    totalPurchasedAnnualRevenue,
    ranges,
    annualRevenueByRanges,
    totalUnitsPurchasedInsights,
    totalSpentInsights,
    organisationsSupported,
    program.program_primary_outcome_name,
    program.total_outcome / (!location ? 1 : program.location?.length || 1),
    program.total_spending / (!location ? 1 : program.location?.length || 1)
  ));

  ({
    totalSpendingForFootPrintPercentage,
    totalOutcomesForFootPrintPercentage,
  } = FootPrintReportUtils.processor(
    totalSpendingForFootPrintPercentage,
    program,
    totalOutcomesForFootPrintPercentage,
    footprintSpending,
    footprintOutcome,
    footprintProgramsSupported,
    location
  ));
  ({
    overallMinUnitsPurchasedGeographyReport,
    overallMaxUnitsPurchasedGeographyReport,
    overallMinSpendingGeographyReport,
    overallMaxSpendingGeographyReport,
  } = GeographicalReportUtils.processor(
    program,
    overallMinUnitsPurchasedGeographyReport,
    overallMaxUnitsPurchasedGeographyReport,
    overallMinSpendingGeographyReport,
    overallMaxSpendingGeographyReport,
    countriesGeographyReport,
    program.location?.length
  ));

  ({ totalOutcomesForBeneficiaryReport, totalSpendingsForBeneficiaryReport } =
    BeneficiaryReportUtils.processor(
      totalOutcomesForBeneficiaryReport,
      program,
      totalSpendingsForBeneficiaryReport,
      agePercentageBySpending,
      agePercentageByOutcomes,
      genderPercentageBySpending,
      genderPercentageByOutcomes,
      characteristicPercentageBySpending,
      characteristicPercentageByOutcomes
    ));

  return {
    totalSpendingAnnualRevenue,
    totalPurchasedAnnualRevenue,
    totalUnitsPurchasedInsights,
    totalSpentInsights,
    totalSpendingForFootPrintPercentage,
    totalOutcomesForFootPrintPercentage,
    overallMinUnitsPurchasedGeographyReport,
    overallMaxUnitsPurchasedGeographyReport,
    overallMinSpendingGeographyReport,
    overallMaxSpendingGeographyReport,
    totalOutcomesForBeneficiaryReport,
    totalSpendingsForBeneficiaryReport,
  };
}

function buyerOrgReportGenerator(programs, location, categories) {
  let {
    totalSpendingAnnualRevenue,
    totalPurchasedAnnualRevenue,
    totalUnitsPurchasedInsights,
    totalSpentInsights,
    totalSpendingForFootPrintPercentage,
    totalOutcomesForFootPrintPercentage,
    overallMinUnitsPurchasedGeographyReport,
    overallMaxUnitsPurchasedGeographyReport,
    overallMinSpendingGeographyReport,
    overallMaxSpendingGeographyReport,
    totalOutcomesForBeneficiaryReport,
    totalSpendingsForBeneficiaryReport,
  } = lets();

  const {
    outcomeMapSpending,
    outcomeMapUnits,
    outcomeMapSpendingProgramsSupported,
    outcomeMapUnitsProgramsSupported,
    ranges,
    resultAnnualRevenue,
    organisationsSupported,
    footprintSpending,
    footprintOutcome,
    footprintProgramsSupported,
    countriesGeographyReport,
    agePercentageBySpending,
    agePercentageByOutcomes,
    ageBySpending,
    ageByOutcomes,
    genderPercentageBySpending,
    genderPercentageByOutcomes,
    genderBySpending,
    genderByOutcomes,
    characteristicPercentageBySpending,
    characteristicPercentageByOutcomes,
    characteristicBySpending,
    characteristicByOutcomes,
    annualRevenueByRanges,
  } = constants();

  programs.forEach((program) => {
    ({
      totalSpendingAnnualRevenue,
      totalPurchasedAnnualRevenue,
      totalUnitsPurchasedInsights,
      totalSpentInsights,
      totalSpendingForFootPrintPercentage,
      totalOutcomesForFootPrintPercentage,
      overallMinUnitsPurchasedGeographyReport,
      overallMaxUnitsPurchasedGeographyReport,
      overallMinSpendingGeographyReport,
      overallMaxSpendingGeographyReport,
      totalOutcomesForBeneficiaryReport,
      totalSpendingsForBeneficiaryReport,
    } = processor(
      totalSpendingAnnualRevenue,
      totalPurchasedAnnualRevenue,
      totalUnitsPurchasedInsights,
      totalSpentInsights,
      program,
      outcomeMapSpending,
      outcomeMapUnits,
      outcomeMapSpendingProgramsSupported,
      outcomeMapUnitsProgramsSupported,
      ranges,
      annualRevenueByRanges,
      organisationsSupported,
      location,
      totalSpendingForFootPrintPercentage,
      totalOutcomesForFootPrintPercentage,
      footprintSpending,
      footprintOutcome,
      footprintProgramsSupported,
      overallMinUnitsPurchasedGeographyReport,
      overallMaxUnitsPurchasedGeographyReport,
      overallMinSpendingGeographyReport,
      overallMaxSpendingGeographyReport,
      countriesGeographyReport,
      totalOutcomesForBeneficiaryReport,
      totalSpendingsForBeneficiaryReport,
      agePercentageBySpending,
      agePercentageByOutcomes,
      genderPercentageBySpending,
      genderPercentageByOutcomes,
      characteristicPercentageBySpending,
      characteristicPercentageByOutcomes
    ));
  });
  return postProcessor(
    outcomeMapSpending,
    outcomeMapUnits,
    outcomeMapSpendingProgramsSupported,
    outcomeMapUnitsProgramsSupported,
    totalSpentInsights,
    organisationsSupported,
    programs.length,
    totalUnitsPurchasedInsights,
    footprintSpending,
    footprintOutcome,
    footprintProgramsSupported,
    totalSpendingForFootPrintPercentage,
    totalOutcomesForFootPrintPercentage,
    location,
    countriesGeographyReport,
    overallMinUnitsPurchasedGeographyReport,
    overallMaxUnitsPurchasedGeographyReport,
    overallMinSpendingGeographyReport,
    overallMaxSpendingGeographyReport,
    agePercentageBySpending,
    agePercentageByOutcomes,
    ageBySpending,
    ageByOutcomes,
    genderPercentageBySpending,
    genderPercentageByOutcomes,
    genderBySpending,
    genderByOutcomes,
    characteristicPercentageBySpending,
    characteristicPercentageByOutcomes,
    characteristicBySpending,
    characteristicByOutcomes,
    totalSpendingsForBeneficiaryReport,
    totalOutcomesForBeneficiaryReport,
    categories,
    ranges,
    annualRevenueByRanges,
    resultAnnualRevenue,
    totalSpendingAnnualRevenue,
    totalPurchasedAnnualRevenue
  );
}

module.exports = {
  buyerOrgReportGenerator,
};
