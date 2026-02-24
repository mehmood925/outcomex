class OutcomeAndAnnualRevenueReportUtils {
  static constants() {
    const outcomeMapSpending = new Map();
    const outcomeMapUnits = new Map();
    const outcomeMapSpendingProgramsSupported = new Map();
    const outcomeMapUnitsProgramsSupported = new Map();
    const ranges = [
      { min: 0, max: 500000, text: '$0-$500K' },
      { min: 500000, max: 2000000, text: '$500K-$2M' },
      { min: 2000000, max: 10000000, text: '$2M-$10M' },
      { min: 10000000, max: 100000000, text: '$10M-$100M' },
      { min: 100000000, max: 500000000, text: '$100M-$500M' },
      { min: 500000000, max: 100000000000, text: '>$500M' },
    ];

    const resultAnnualRevenue = {
      producerAnnualRevenueReportBySpending: {},
      producerAnnualRevenueReportByOutcomePurchased: {},
      spending: {},
      outcomes: {},
      programsSupported: {},
    };

    const organisationsSupported = new Set();
    const annualRevenueByRanges = {};
    return {
      outcomeMapSpending,
      outcomeMapUnits,
      outcomeMapSpendingProgramsSupported,
      outcomeMapUnitsProgramsSupported,
      ranges,
      resultAnnualRevenue,
      organisationsSupported,
      annualRevenueByRanges,
    };
  }

  static lets() {
    const totalSpendingAnnualRevenue = 0;
    const totalPurchasedAnnualRevenue = 0;
    const totalUnitsPurchasedInsights = 0;
    const totalSpentInsights = 0;
    return {
      totalSpendingAnnualRevenue,
      totalPurchasedAnnualRevenue,
      totalUnitsPurchasedInsights,
      totalSpentInsights,
    };
  }

  static processor(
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
    programPrimaryOutcomeName,
    unitsPurchased,
    totalSpending
  ) {
    const totalPrice = outcomeMapSpending.has(programPrimaryOutcomeName)
      ? totalSpending + outcomeMapSpending.get(programPrimaryOutcomeName)
      : totalSpending;
    const totalUnits = outcomeMapUnits.has(programPrimaryOutcomeName)
      ? unitsPurchased + outcomeMapUnits.get(programPrimaryOutcomeName)
      : unitsPurchased;
    const totalProgramsSupportedByPrice =
      outcomeMapSpendingProgramsSupported.has(programPrimaryOutcomeName)
        ? 1 + outcomeMapSpendingProgramsSupported.get(programPrimaryOutcomeName)
        : 1;
    const totalProgramsSupportedByUnits = outcomeMapUnitsProgramsSupported.has(
      programPrimaryOutcomeName
    )
      ? 1 + outcomeMapUnitsProgramsSupported.get(programPrimaryOutcomeName)
      : 1;
    outcomeMapSpending.set(programPrimaryOutcomeName, totalPrice);
    outcomeMapUnits.set(programPrimaryOutcomeName, totalUnits);
    outcomeMapSpendingProgramsSupported.set(
      programPrimaryOutcomeName,
      totalProgramsSupportedByPrice
    );
    outcomeMapUnitsProgramsSupported.set(
      programPrimaryOutcomeName,
      totalProgramsSupportedByUnits
    );

    totalSpendingAnnualRevenue += totalSpending;
    totalPurchasedAnnualRevenue += unitsPurchased;

    ranges.forEach(({ min, max, text }) => {
      if (!annualRevenueByRanges[text]) {
        annualRevenueByRanges[text] = {
          spendingSum: 0,
          purchasedSum: 0,
          programsCount: 0,
        };
      }

      if (
        program.producer_organisation.annual_revenue >= min &&
        program.producer_organisation.annual_revenue < max
      ) {
        annualRevenueByRanges[text].spendingSum += totalSpending;
        annualRevenueByRanges[text].purchasedSum += unitsPurchased;
        annualRevenueByRanges[text].programsCount += 1;
      }
    });

    totalUnitsPurchasedInsights += unitsPurchased;
    totalSpentInsights += totalSpending;
    organisationsSupported.add(program.producer_organisation.title);

    return {
      totalSpendingAnnualRevenue,
      totalPurchasedAnnualRevenue,
      totalUnitsPurchasedInsights,
      totalSpentInsights,
    };
  }

  static postProcessorOutcome(
    outcomeMapSpending,
    outcomeMapUnits,
    outcomeMapSpendingProgramsSupported,
    outcomeMapUnitsProgramsSupported
  ) {
    let outcomeReportBySpending = Array.from(
      outcomeMapSpending,
      ([key, value]) => ({
        key: value,
        value: key,
      })
    ).sort((a, b) => b.key - a.key);

    outcomeReportBySpending = outcomeReportBySpending.map(({ key, value }) => {
      key = parseFloat(key.toFixed(2));
      return { key: value, value: key };
    });

    let outcomeMapSpendingProgramsSupportedReport = Array.from(
      outcomeMapSpendingProgramsSupported,
      ([key, value]) => ({
        key: value,
        value: key,
      })
    ).sort((a, b) => b.key - a.key);

    outcomeMapSpendingProgramsSupportedReport =
      outcomeMapSpendingProgramsSupportedReport.map(({ key, value }) => {
        key = parseFloat(key.toFixed(2));
        return { key: value, value: key };
      });

    let outcomeMapUnitsProgramsSupportedReport = Array.from(
      outcomeMapUnitsProgramsSupported,
      ([key, value]) => ({
        key: value,
        value: key,
      })
    ).sort((a, b) => b.key - a.key);

    outcomeMapUnitsProgramsSupportedReport =
      outcomeMapUnitsProgramsSupportedReport.map(({ key, value }) => {
        key = parseFloat(key.toFixed(2));
        return { key: value, value: key };
      });

    const outcomeReportByOutcomePurchased = Array.from(
      outcomeMapUnits,
      ([key, value]) => ({
        key,
        value,
      })
    ).sort((a, b) => b.value - a.value);

    const outcomeReportUtilityByOutcomePurchased = {};
    outcomeReportByOutcomePurchased?.forEach((item) => {
      outcomeReportUtilityByOutcomePurchased[item?.key?.toString()] =
        item.value;
    });
    const outcomeReportUtilityByOutcomeSpend = {};
    outcomeReportBySpending?.forEach((item) => {
      outcomeReportUtilityByOutcomeSpend[item?.key?.toString()] = item.value;
    });
    const outcomeReportUtilityByOutcomeSpendProgramsSupported = {};
    outcomeMapSpendingProgramsSupportedReport?.forEach((item) => {
      outcomeReportUtilityByOutcomeSpendProgramsSupported[
        item?.key?.toString()
      ] = item.value;
    });
    const outcomeReportUtilityByOutcomePurchasedProgramsSupported = {};
    outcomeMapUnitsProgramsSupportedReport?.forEach((item) => {
      outcomeReportUtilityByOutcomePurchasedProgramsSupported[
        item?.key?.toString()
      ] = item.value;
    });

    return {
      outcomeReportUtilityByOutcomeSpend,
      outcomeReportUtilityByOutcomePurchased,
      outcomeReportUtilityByOutcomeSpendProgramsSupported,
      outcomeReportUtilityByOutcomePurchasedProgramsSupported,
    };
  }

  static postProcessorAnnualRevenue(
    ranges,
    annualRevenueByRanges,
    resultAnnualRevenue,
    totalSpendingAnnualRevenue,
    totalPurchasedAnnualRevenue
  ) {
    ranges.forEach(({ text }) => {
      const rangeData = annualRevenueByRanges[text];
      if (rangeData && rangeData.spendingSum > 0) {
        resultAnnualRevenue.producerAnnualRevenueReportBySpending[text] = (
          (rangeData.spendingSum / totalSpendingAnnualRevenue) *
          100
        ).toFixed(2);
        resultAnnualRevenue.spending[text] = rangeData.spendingSum;
      }
      if (rangeData && rangeData.purchasedSum > 0) {
        resultAnnualRevenue.producerAnnualRevenueReportByOutcomePurchased[
          text
        ] = (
          (rangeData.purchasedSum / totalPurchasedAnnualRevenue) *
          100
        ).toFixed(2);
        resultAnnualRevenue.outcomes[text] = rangeData.purchasedSum;
        resultAnnualRevenue.programsSupported[text] = rangeData.programsCount;
      }
    });

    return {
      producerAnnualRevenueBySpend:
        resultAnnualRevenue.producerAnnualRevenueReportBySpending,
      producerAnnualRevenueByOutcomePurchased:
        resultAnnualRevenue.producerAnnualRevenueReportByOutcomePurchased,
      producerAnnualRevenueAmountSpend: resultAnnualRevenue.spending,
      producerAnnualRevenueOutcomes: resultAnnualRevenue.outcomes,
      producerAnnualRevenueProgramsSupported:
        resultAnnualRevenue.programsSupported,
    };
  }
}
module.exports = OutcomeAndAnnualRevenueReportUtils;
