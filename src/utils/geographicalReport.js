const { divideAndRoundTwoNumbers } = require('./mathUtils');

class GeographicalReportUtils {
  static constants() {
    return [];
  }

  static lets() {
    const overallMinUnitsPurchasedGeographyReport = Infinity;
    const overallMaxUnitsPurchasedGeographyReport = -Infinity;
    const overallMinSpendingGeographyReport = Infinity;
    const overallMaxSpendingGeographyReport = -Infinity;
    return {
      overallMinUnitsPurchasedGeographyReport,
      overallMaxUnitsPurchasedGeographyReport,
      overallMinSpendingGeographyReport,
      overallMaxSpendingGeographyReport,
    };
  }

  static initializeCountry(countries, countryName) {
    if (!countries[countryName]) {
      countries[countryName] = {
        title: countryName,
        totalSpending: 0,
        totalUnitsPurchased: 0,
        programsSupported: 0,
      };
    }
  }

  static calculateCountryStats(
    program,
    locationCount,
    countriesGeographyReport,
    countryName,
    overallMinUnitsPurchasedGeographyReport,
    overallMaxUnitsPurchasedGeographyReport,
    overallMinSpendingGeographyReport,
    overallMaxSpendingGeographyReport
  ) {
    const totalSpendingPerLocation = divideAndRoundTwoNumbers(
      program.total_spending,
      locationCount
    );

    const totalUnitsPurchasedPerLocation = divideAndRoundTwoNumbers(
      program.total_outcome,
      locationCount
    );

    GeographicalReportUtils.calculateTotalsPerLocation(
      countriesGeographyReport,
      countryName,
      totalSpendingPerLocation,
      totalUnitsPurchasedPerLocation
    );

    ({
      overallMinUnitsPurchasedGeographyReport,
      overallMaxUnitsPurchasedGeographyReport,
    } = GeographicalReportUtils.calculateMinMaxUnitsPurchased(
      overallMinUnitsPurchasedGeographyReport,
      countriesGeographyReport,
      countryName,
      overallMaxUnitsPurchasedGeographyReport
    ));

    ({ overallMinSpendingGeographyReport, overallMaxSpendingGeographyReport } =
      GeographicalReportUtils.calculateMinMaxSpendings(
        overallMinSpendingGeographyReport,
        countriesGeographyReport,
        countryName,
        overallMaxSpendingGeographyReport
      ));

    return {
      overallMinUnitsPurchasedGeographyReport,
      overallMaxUnitsPurchasedGeographyReport,
      overallMinSpendingGeographyReport,
      overallMaxSpendingGeographyReport,
    };
  }

  static processLocationData(
    locationGeographyReport,
    countriesGeographyReport,
    program,
    locationCount,
    overallMinUnitsPurchasedGeographyReport,
    overallMaxUnitsPurchasedGeographyReport,
    overallMinSpendingGeographyReport,
    overallMaxSpendingGeographyReport
  ) {
    const countryName = locationGeographyReport.country;
    GeographicalReportUtils.initializeCountry(
      countriesGeographyReport,
      countryName
    );

    return GeographicalReportUtils.calculateCountryStats(
      program,
      locationCount,
      countriesGeographyReport,
      countryName,
      overallMinUnitsPurchasedGeographyReport,
      overallMaxUnitsPurchasedGeographyReport,
      overallMinSpendingGeographyReport,
      overallMaxSpendingGeographyReport
    );
  }

  static calculateMinMaxUnitsPurchased(
    overallMinUnitsPurchasedGeographyReport,
    countries,
    countryName,
    overallMaxUnitsPurchasedGeographyReport
  ) {
    overallMinUnitsPurchasedGeographyReport = Math.min(
      overallMinUnitsPurchasedGeographyReport,
      countries[countryName].totalUnitsPurchased
    );
    overallMaxUnitsPurchasedGeographyReport = Math.max(
      overallMaxUnitsPurchasedGeographyReport,
      countries[countryName].totalUnitsPurchased
    );

    return {
      overallMinUnitsPurchasedGeographyReport,
      overallMaxUnitsPurchasedGeographyReport,
    };
  }

  static calculateMinMaxSpendings(
    overallMinSpendingGeographyReport,
    countriesGeographyReport,
    countryName,
    overallMaxSpendingGeographyReport
  ) {
    overallMinSpendingGeographyReport = Math.min(
      overallMinSpendingGeographyReport,
      countriesGeographyReport[countryName].totalSpending
    );
    overallMaxSpendingGeographyReport = Math.max(
      overallMaxSpendingGeographyReport,
      countriesGeographyReport[countryName].totalSpending
    );
    return {
      overallMinSpendingGeographyReport,
      overallMaxSpendingGeographyReport,
    };
  }

  static calculateTotalsPerLocation(
    countriesGeographyReport,
    countryName,
    totalSpendingPerLocation,
    totalUnitsPurchasedPerLocation
  ) {
    countriesGeographyReport[countryName].totalSpending +=
      totalSpendingPerLocation;
    countriesGeographyReport[countryName].totalUnitsPurchased +=
      totalUnitsPurchasedPerLocation;
    countriesGeographyReport[countryName].programsSupported += 1;
  }

  static processor(
    program,
    overallMinUnitsPurchasedGeographyReport,
    overallMaxUnitsPurchasedGeographyReport,
    overallMinSpendingGeographyReport,
    overallMaxSpendingGeographyReport,
    countriesGeographyReport,
    locationCount
  ) {
    program.location?.forEach((locationGeographyReport) => {
      ({
        overallMinUnitsPurchasedGeographyReport,
        overallMaxUnitsPurchasedGeographyReport,
        overallMinSpendingGeographyReport,
        overallMaxSpendingGeographyReport,
      } = GeographicalReportUtils.processLocationData(
        locationGeographyReport,
        countriesGeographyReport,
        program,
        locationCount,
        overallMinUnitsPurchasedGeographyReport,
        overallMaxUnitsPurchasedGeographyReport,
        overallMinSpendingGeographyReport,
        overallMaxSpendingGeographyReport
      ));
    });
    return {
      overallMinUnitsPurchasedGeographyReport,
      overallMaxUnitsPurchasedGeographyReport,
      overallMinSpendingGeographyReport,
      overallMaxSpendingGeographyReport,
    };
  }

  static postProcessor(
    location,
    countries,
    overallMinUnitsPurchased,
    overallMaxUnitsPurchased,
    overallMinSpending,
    overallMaxSpending
  ) {
    return {
      countriesReport: {
        countries: location
          ? Object.values(countries).filter(
              (country) => country.title === location
            )
          : Object.values(countries),
        stats: {
          overallMinUnitsPurchased,
          overallMaxUnitsPurchased,
          overallMinSpending,
          overallMaxSpending,
        },
      },
    };
  }
}
module.exports = GeographicalReportUtils;
