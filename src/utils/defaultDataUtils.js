const CustomError = require('./error');
const ERROR_CODES = require('../constant/errorMessages');
const {
  IMPACT_AREA_INFO_KEY,
  BENEFICIARY_INFO_KEY,
  COUNTRIES_KEY,
} = require('../constant/constants');

class DefaultDataUtils {
  static checkCountryExists(countries, countryName) {
    const country = countries?.find((c) => c.name === countryName);
    if (!country) {
      throw new CustomError(ERROR_CODES.COUNTRY_NOT_FOUND(countryName));
    }
    return country;
  }

  static getDataByKey(resultArray, inputKey) {
    const foundObj = resultArray?.find((obj) => obj.key === inputKey);
    return foundObj ? foundObj.data : null;
  }

  static checkEntityTypeDataExists(entityTypeData, name, value) {
    const entity = entityTypeData?.find((item) => item.name === name);
    if (!entity) {
      throw new CustomError(ERROR_CODES.ENTITY_TYPE_NOT_FOUND(name));
    }
    if (!entity.entity_values.includes(value)) {
      throw new CustomError(ERROR_CODES.ENTITY_VALUE_NOT_FOUND(value));
    }
    return true;
  }

  static checkEntityTypeExists(entityTypeData, name) {
    const entity = entityTypeData?.find((item) => item.name === name);
    if (!entity) {
      throw new CustomError(ERROR_CODES.ENTITY_TYPE_NOT_FOUND(name));
    }
  }

  static checkBeneficiaryDataExists(
    beneficiaryInfo,
    typesArray,
    subClassificationsArray
  ) {
    typesArray?.forEach((type) => {
      const typeExists = beneficiaryInfo?.some((obj) => obj.type === type);
      if (!typeExists) {
        throw new CustomError(ERROR_CODES.TYPE_NOT_FOUND(type));
      }
    });

    subClassificationsArray?.forEach((subClassification) => {
      const classificationExists = beneficiaryInfo.some((obj) =>
        obj.sub_classifications.includes(subClassification)
      );
      if (!classificationExists) {
        throw new CustomError(
          ERROR_CODES.CLASSIFICATION_NOT_FOUND(subClassification)
        );
      }
    });
  }

  static checkCountriesExist(countries, requestedCountries) {
    const countryNames = countries.map((country) => country?.name);
    requestedCountries?.forEach((requestedCountry) => {
      if (!countryNames.includes(requestedCountry?.country)) {
        throw new CustomError(
          ERROR_CODES.COUNTRY_NOT_FOUND(requestedCountry?.country)
        );
      }
    });
    return true;
  }

  static checkImpactAreaExistence(impactAreasList, impactAreaInfo) {
    impactAreaInfo?.forEach((impactArea) => {
      const predefinedImpactArea = impactAreasList.find(
        (area) => area.title === impactArea.title
      );

      if (!predefinedImpactArea) {
        throw new CustomError(ERROR_CODES.AREA_NOT_FOUND(impactArea.title));
      }

      impactArea.sub_impacts?.forEach((subImpact) => {
        const predefinedSubImpact = predefinedImpactArea.subImpacts.find(
          (sub) => sub.title === subImpact.title
        );

        if (!predefinedSubImpact) {
          throw new CustomError(
            ERROR_CODES.SUB_IMPACT_NOT_FOUND(subImpact.title)
          );
        }
      });
    });
  }

  static checkDefaultData(
    defaultData,
    beneficiaryInfo,
    countries,
    impactAreaInfo
  ) {
    DefaultDataUtils.checkBeneficiaryDataExists(
      DefaultDataUtils.getDataByKey(defaultData, BENEFICIARY_INFO_KEY),
      beneficiaryInfo.type,
      beneficiaryInfo.classification
    );

    DefaultDataUtils.checkCountriesExist(
      DefaultDataUtils.getDataByKey(defaultData, COUNTRIES_KEY),
      countries
    );

    DefaultDataUtils.checkImpactAreaExistence(
      DefaultDataUtils.getDataByKey(defaultData, IMPACT_AREA_INFO_KEY),
      impactAreaInfo
    );
  }
}

module.exports = { DefaultDataUtils };
