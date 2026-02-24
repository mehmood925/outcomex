const { roundNumber, roundNumberNonDecimal } = require('./mathUtils');

class BeneficiaryReportUtils {
  static storeAndRoundBeneficiaryDataBeforePercentage(
    agePercentageBySpending,
    agePercentageByOutcomes,
    genderPercentageBySpending,
    genderPercentageByOutcomes,
    characteristicPercentageBySpending,
    characteristicPercentageByOutcomes
  ) {
    const roundObjectValues = (obj) => {
      const roundedObj = {};
      Object.keys(obj).forEach((key) => {
        roundedObj[key] = roundNumberNonDecimal(obj[key]);
      });
      return roundedObj;
    };

    return {
      ageBySpendingParam: roundObjectValues(agePercentageBySpending),
      ageByOutcomesParam: roundObjectValues(agePercentageByOutcomes),
      genderBySpendingParam: roundObjectValues(genderPercentageBySpending),
      genderByOutcomesParam: roundObjectValues(genderPercentageByOutcomes),
      characteristicBySpendingParam: roundObjectValues(
        characteristicPercentageBySpending
      ),
      characteristicByOutcomesParam: roundObjectValues(
        characteristicPercentageByOutcomes
      ),
    };
  }

  static calculateBeneficiaryDataTotalPercentagePerBuyerOrganization(
    agePercentageBySpending,
    agePercentageByOutcomes,
    genderPercentageBySpending,
    genderPercentageByOutcomes,
    characteristicPercentageBySpending,
    characteristicPercentageByOutcomes,
    totalSpendings,
    totalOutcomes
  ) {
    Object.keys(agePercentageBySpending).forEach((key) => {
      agePercentageBySpending[key] = roundNumber(
        (agePercentageBySpending[key] / totalSpendings) * 100
      );
      agePercentageByOutcomes[key] = roundNumber(
        (agePercentageByOutcomes[key] / totalOutcomes) * 100
      );
    });

    Object.keys(genderPercentageBySpending).forEach((key) => {
      genderPercentageBySpending[key] = roundNumber(
        (genderPercentageBySpending[key] / totalSpendings) * 100
      );
      genderPercentageByOutcomes[key] = roundNumber(
        (genderPercentageByOutcomes[key] / totalOutcomes) * 100
      );
    });

    Object.keys(characteristicPercentageBySpending).forEach((key) => {
      characteristicPercentageBySpending[key] = roundNumber(
        (characteristicPercentageBySpending[key] / totalSpendings) * 100
      );
      characteristicPercentageByOutcomes[key] = roundNumber(
        (characteristicPercentageByOutcomes[key] / totalOutcomes) * 100
      );
    });
  }

  static filterBeneficiaryData(inputFilter, object) {
    if (!inputFilter) {
      return object;
    }
    const filteredObject = {};
    const filteredValue = object[inputFilter];
    if (filteredValue !== undefined) {
      filteredObject[inputFilter] = filteredValue;
    }
    return filteredObject;
  }

  static filterBeneficiaryReport(param, categories) {
    let {
      agePercentageBySpending,
      agePercentageByOutcomes,
      genderPercentageBySpending,
      genderPercentageByOutcomes,

      characteristicPercentageBySpending,
      characteristicPercentageByOutcomes,
    } = param;
    const {
      ageBySpending,
      ageByOutcomes,
      genderBySpending,
      genderByOutcomes,
      characteristicBySpending,
      characteristicByOutcomes,
    } = param;
    const { ageCategory, genderCategory, additionalCategory } = categories;
    agePercentageBySpending = BeneficiaryReportUtils.filterBeneficiaryData(
      ageCategory,
      agePercentageBySpending
    );
    agePercentageByOutcomes = BeneficiaryReportUtils.filterBeneficiaryData(
      ageCategory,
      agePercentageByOutcomes
    );
    genderPercentageBySpending = BeneficiaryReportUtils.filterBeneficiaryData(
      genderCategory,
      genderPercentageBySpending
    );
    genderPercentageByOutcomes = BeneficiaryReportUtils.filterBeneficiaryData(
      genderCategory,
      genderPercentageByOutcomes
    );
    characteristicPercentageBySpending =
      BeneficiaryReportUtils.filterBeneficiaryData(
        additionalCategory,
        characteristicPercentageBySpending
      );
    characteristicPercentageByOutcomes =
      BeneficiaryReportUtils.filterBeneficiaryData(
        additionalCategory,
        characteristicPercentageByOutcomes
      );

    return {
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
    };
  }

  static populateAgePercentageData(
    ageDataArray,
    agePercentageBySpendingParam,
    agePercentageByOutcomesParam,
    totalSpendingByProgram,
    totalSpendingByOutcomes
  ) {
    ageDataArray.forEach((eachAgeGroup) => {
      const amountEachGroup = roundNumber(
        (eachAgeGroup.value / 100) * totalSpendingByProgram
      );

      const outcomesEachGroup = roundNumber(
        (eachAgeGroup.value / 100) * totalSpendingByOutcomes
      );

      agePercentageBySpendingParam[eachAgeGroup.key] = roundNumber(
        agePercentageBySpendingParam[eachAgeGroup.key] || 0
      );
      agePercentageBySpendingParam[eachAgeGroup.key] = roundNumber(
        agePercentageBySpendingParam[eachAgeGroup.key] + amountEachGroup
      );

      agePercentageByOutcomesParam[eachAgeGroup.key] = roundNumber(
        agePercentageByOutcomesParam[eachAgeGroup.key] || 0
      );
      agePercentageByOutcomesParam[eachAgeGroup.key] = roundNumber(
        agePercentageByOutcomesParam[eachAgeGroup.key] + outcomesEachGroup
      );
    });
  }

  static populateGenderPercentageData(
    genderDataArray,
    genderPercentageBySpendingParam,
    genderPercentageByOutcomesParam,
    totalSpendingByProgram,
    totalSpendingByOutcomes
  ) {
    genderDataArray.forEach((eachGenderGroup) => {
      const amountEachGroup = roundNumber(
        (eachGenderGroup.value / 100) * totalSpendingByProgram
      );

      const outcomesEachGroup = roundNumber(
        (eachGenderGroup.value / 100) * totalSpendingByOutcomes
      );

      genderPercentageBySpendingParam[eachGenderGroup.key] =
        genderPercentageBySpendingParam[eachGenderGroup.key]
          ? amountEachGroup +
            parseFloat(genderPercentageBySpendingParam[eachGenderGroup.key])
          : amountEachGroup;

      genderPercentageByOutcomesParam[eachGenderGroup.key] =
        genderPercentageByOutcomesParam[eachGenderGroup.key]
          ? outcomesEachGroup +
            parseFloat(genderPercentageByOutcomesParam[eachGenderGroup.key])
          : outcomesEachGroup;
    });
  }

  static populateCharacteristicPercentageData(
    characteristicDataArray,
    characteristicPercentageBySpendingParam,
    characteristicPercentageByOutcomesParam,
    totalSpendingByProgram,
    totalSpendingByOutcomes
  ) {
    characteristicDataArray.forEach((eachCharacteristicGroup) => {
      const amountEachGroup = roundNumber(
        (eachCharacteristicGroup.value / 100) * totalSpendingByProgram
      );

      const outcomesEachGroup = roundNumber(
        (eachCharacteristicGroup.value / 100) * totalSpendingByOutcomes
      );

      characteristicPercentageBySpendingParam[eachCharacteristicGroup.key] =
        characteristicPercentageBySpendingParam[eachCharacteristicGroup.key]
          ? amountEachGroup +
            parseFloat(
              characteristicPercentageBySpendingParam[
                eachCharacteristicGroup.key
              ]
            )
          : amountEachGroup;

      characteristicPercentageByOutcomesParam[eachCharacteristicGroup.key] =
        characteristicPercentageByOutcomesParam[eachCharacteristicGroup.key]
          ? outcomesEachGroup +
            parseFloat(
              characteristicPercentageByOutcomesParam[
                eachCharacteristicGroup.key
              ]
            )
          : outcomesEachGroup;
    });
  }

  static processor(
    totalOutcomesForBeneficiaryReportParam,
    programData,
    totalSpendingsForBeneficiaryReportParam,
    agePercentageBySpendingParam,
    agePercentageByOutcomesParam,
    genderPercentageBySpendingParam,
    genderPercentageByOutcomesParam,
    characteristicPercentageBySpendingParam,
    characteristicPercentageByOutcomesParam
  ) {
    totalOutcomesForBeneficiaryReportParam += programData.total_outcome;
    totalSpendingsForBeneficiaryReportParam += programData.total_spending;
    if (programData?.beneficiary_age_percentage) {
      BeneficiaryReportUtils.populateAgePercentageData(
        programData.beneficiary_age_percentage,
        agePercentageBySpendingParam,
        agePercentageByOutcomesParam,
        programData.total_spending,
        programData.total_outcome
      );
    }
    if (programData?.beneficiary_gender_percentage) {
      BeneficiaryReportUtils.populateGenderPercentageData(
        programData.beneficiary_gender_percentage,
        genderPercentageBySpendingParam,
        genderPercentageByOutcomesParam,
        programData.total_spending,
        programData.total_outcome
      );
    }

    if (programData?.beneficiary_other_percentage) {
      BeneficiaryReportUtils.populateCharacteristicPercentageData(
        programData.beneficiary_other_percentage,
        characteristicPercentageBySpendingParam,
        characteristicPercentageByOutcomesParam,
        programData.total_spending,
        programData.total_outcome
      );
    }
    return {
      totalOutcomesForBeneficiaryReport: totalOutcomesForBeneficiaryReportParam,
      totalSpendingsForBeneficiaryReport:
        totalSpendingsForBeneficiaryReportParam,
    };
  }

  static postProcessor(
    agePercentageBySpendingParam,
    agePercentageByOutcomesParam,
    ageBySpendingParam,
    ageByOutcomesParam,
    genderPercentageBySpendingParam,
    genderPercentageByOutcomesParam,
    genderBySpendingParam,
    genderByOutcomesParam,
    characteristicPercentageBySpendingParam,
    characteristicPercentageByOutcomesParam,
    characteristicBySpendingParam,
    characteristicByOutcomesParam,
    totalSpendingsForBeneficiaryReportParam,
    totalOutcomesForBeneficiaryReportParam,
    categoriesParam
  ) {
    ({
      ageBySpendingParam,
      ageByOutcomesParam,
      genderBySpendingParam,
      genderByOutcomesParam,
      characteristicBySpendingParam,
      characteristicByOutcomesParam,
    } = BeneficiaryReportUtils.storeAndRoundBeneficiaryDataBeforePercentage(
      agePercentageBySpendingParam,
      agePercentageByOutcomesParam,
      genderPercentageBySpendingParam,
      genderPercentageByOutcomesParam,
      characteristicPercentageBySpendingParam,
      characteristicPercentageByOutcomesParam
    ));

    BeneficiaryReportUtils.calculateBeneficiaryDataTotalPercentagePerBuyerOrganization(
      agePercentageBySpendingParam,
      agePercentageByOutcomesParam,
      genderPercentageBySpendingParam,
      genderPercentageByOutcomesParam,
      characteristicPercentageBySpendingParam,
      characteristicPercentageByOutcomesParam,
      totalSpendingsForBeneficiaryReportParam,
      totalOutcomesForBeneficiaryReportParam
    );
    const beneficiaryReport = BeneficiaryReportUtils.filterBeneficiaryReport(
      {
        agePercentageBySpending: agePercentageBySpendingParam,
        agePercentageByOutcomes: agePercentageByOutcomesParam,
        ageBySpending: ageBySpendingParam,
        ageByOutcomes: ageByOutcomesParam,
        genderPercentageBySpending: genderPercentageBySpendingParam,
        genderPercentageByOutcomes: genderPercentageByOutcomesParam,
        genderBySpending: genderBySpendingParam,
        genderByOutcomes: genderByOutcomesParam,
        characteristicPercentageBySpending:
          characteristicPercentageBySpendingParam,
        characteristicPercentageByOutcomes:
          characteristicPercentageByOutcomesParam,
        characteristicBySpending: characteristicBySpendingParam,
        characteristicByOutcomes: characteristicByOutcomesParam,
      },
      categoriesParam
    );
    return { beneficiaryReport };
  }

  static lets() {
    const totalOutcomesForBeneficiaryReport = 0.0;
    const totalSpendingsForBeneficiaryReport = 0.0;
    return {
      totalOutcomesForBeneficiaryReport,
      totalSpendingsForBeneficiaryReport,
    };
  }

  static constants() {
    const agePercentageBySpending = {};
    const agePercentageByOutcomes = {};
    const ageBySpending = {};
    const ageByOutcomes = {};
    const genderPercentageBySpending = {};
    const genderPercentageByOutcomes = {};
    const genderBySpending = {};
    const genderByOutcomes = {};
    const characteristicPercentageBySpending = {};
    const characteristicPercentageByOutcomes = {};
    const characteristicBySpending = {};
    const characteristicByOutcomes = {};
    return {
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
    };
  }
}
module.exports = BeneficiaryReportUtils;
