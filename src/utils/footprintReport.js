const { roundNumber } = require('./mathUtils');

class FootPrintReportUtils {
  static constants() {
    const footprintSpending = {};
    const footprintOutcome = {};
    const footprintProgramsSupported = {};
    return { footprintSpending, footprintOutcome, footprintProgramsSupported };
  }

  static lets() {
    const totalSpendingForFootPrintPercentage = 0;
    const totalOutcomesForFootPrintPercentage = 0;
    return {
      totalSpendingForFootPrintPercentage,
      totalOutcomesForFootPrintPercentage,
    };
  }

  static processor(
    totalSpendingForFootPrintPercentage,
    program,
    totalOutcomesForFootPrintPercentage,
    footprintSpending,
    footprintOutcome,
    footprintProgramsSupported,
    location
  ) {
    totalSpendingForFootPrintPercentage += program.total_spending;
    totalOutcomesForFootPrintPercentage += program.total_outcome;

    if (
      program.producer_organisation &&
      program.producer_organisation.footprint
    ) {
      const { footprint } = program.producer_organisation;
      if (footprintSpending[footprint]) {
        footprintSpending[footprint] += program.total_spending;
        footprintOutcome[footprint] += program.total_outcome;
        footprintProgramsSupported[footprint] += 1;
      } else {
        footprintSpending[footprint] = program.total_spending;
        footprintOutcome[footprint] = program.total_outcome;
        footprintProgramsSupported[footprint] = 1;
      }
      footprintOutcome[footprint] /= !location
        ? 1
        : program.location?.length || 1;
      footprintSpending[footprint] /= !location
        ? 1
        : program.location?.length || 1;
    }
    return {
      totalSpendingForFootPrintPercentage,
      totalOutcomesForFootPrintPercentage,
      footprintProgramsSupported,
    };
  }

  static postProcessor(
    footprintSpending,
    footprintOutcome,
    footprintProgramsSupported,
    totalSpendingForFootPrintPercentage,
    totalOutcomesForFootPrintPercentage
  ) {
    const footprintSpendingPercentage = {};
    const footprintOutcomePercentage = {};
    const footPrintProgramsSupported = {};
    const totalFootprintSpending = {};
    const totalFootprintOutcome = {};

    Object.entries(footprintSpending).forEach(([footprint, spending]) => {
      const outcome = footprintOutcome[footprint];
      const spendingPercentage =
        (spending / totalSpendingForFootPrintPercentage) * 100;
      const outcomePercentage =
        (outcome / totalOutcomesForFootPrintPercentage) * 100;

      footprintSpendingPercentage[footprint] = roundNumber(spendingPercentage);
      footprintOutcomePercentage[footprint] = roundNumber(outcomePercentage);
      footPrintProgramsSupported[footprint] =
        footprintProgramsSupported[footprint];
      totalFootprintSpending[footprint] = roundNumber(spending);
      totalFootprintOutcome[footprint] = roundNumber(outcome);
    });
    return {
      footprintSpendingPercentage,
      footprintOutcomePercentage,
      totalFootprintSpending,
      totalFootprintOutcome,
      footPrintProgramsSupported,
    };
  }
}
module.exports = FootPrintReportUtils;
