const { buyerOrgReportGenerator } = require('../utils/buyerOrganizationReport');

class Reports {
  static programsMasterReportProcessor(buyerPrograms, location, categories) {
    const masterReport = buyerOrgReportGenerator(
      buyerPrograms?.items,
      location,
      categories
    );

    const footprintReport = {
      footprintSpendingPercentage: masterReport.footprintSpendingPercentage,
      footprintOutcomePercentage: masterReport.footprintOutcomePercentage,
      footprintSpending: masterReport.totalFootprintSpending,
      footprintOutcome: masterReport.totalFootprintOutcome,
      footprintProgramsSupported: masterReport.footPrintProgramsSupported,
    };

    const outcomeReport = {
      outcomeReportBySpending: masterReport.outcomeReportUtilityByOutcomeSpend,
      outcomeReportByOutcomePurchased:
        masterReport.outcomeReportUtilityByOutcomePurchased,
      producerAnnualRevenueReportBySpending:
        masterReport.producerAnnualRevenueBySpend,
      producerAnnualRevenueReportByOutcomePurchased:
        masterReport.producerAnnualRevenueByOutcomePurchased,
      producerAnnualRevenueReportSpendAmount:
        masterReport.producerAnnualRevenueAmountSpend,
      producerAnnualRevenueReportOutcomesPurchased:
        masterReport.producerAnnualRevenueOutcomes,
      producerAnnualRevenueReportProgramsSupported:
        masterReport.producerAnnualRevenueProgramsSupported,
      buyerInsights: masterReport.buyerInsights,
      programSupportedBySpend:
        masterReport.outcomeReportUtilityByOutcomeSpendProgramsSupported,
      programSupportedByUnits:
        masterReport.outcomeReportUtilityByOutcomePurchasedProgramsSupported,
    };

    const { countriesReport } = masterReport;
    const { beneficiaryReport } = masterReport;

    return {
      footprintReport,
      beneficiaryReport,
      outcomeReport,
      countriesReport,
    };
  }
}

module.exports = Reports;
