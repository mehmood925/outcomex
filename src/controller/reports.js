const ReportsService = require('../service/reports');

class Reports {
  static getGeographicalDistributionReport(buyerPrograms, location, next) {
    try {
      const result = ReportsService.getGeographicalDistributionReport(
        buyerPrograms,
        location
      );
      return result;
    } catch (error) {
      next(error);
    }
    return null;
  }

  static getFootprintPercentageReport(buyerPrograms, next) {
    try {
      const result = ReportsService.getFootprintPercentageReport(buyerPrograms);
      return result;
    } catch (error) {
      next(error);
    }
    return null;
  }

  static getBeneficiaryReport(buyerPrograms, categories, next) {
    try {
      const result = ReportsService.getBeneficiaryReport(
        buyerPrograms,
        categories
      );
      return result;
    } catch (error) {
      next(error);
    }
    return null;
  }

  static programsMasterReport(buyerPrograms, location, categories, next) {
    try {
      const result = ReportsService.programsMasterReportProcessor(
        buyerPrograms,
        location,
        categories
      );
      return result;
    } catch (error) {
      next(error);
    }
    return null;
  }
}

module.exports = Reports;
