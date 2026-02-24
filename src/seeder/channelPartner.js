const DefaultDataService = require('../service/defaultData');
const ProgramService = require('../service/program');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const { COSMOS_DB } = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

async function getAllPrograms() {
  return ProgramService.getAllProgramsForSeeder();
}
async function getDefaultDataSeeder() {
  return DefaultDataService.getAllDefaultData();
}
const getBeneficiaryInfo = async (data) =>
  data.filter((item) => item.key === 'beneficiaryInfo')[0].data;

const getImpactAreaInfo = async (data) =>
  data.filter((item) => item.key === 'impactAreaInfo')[0].data;

const createChannelPartnerItem = (
  impactAreaInfoData,
  beneficiaryInfoData,
  preferredLocation
) => ({
  id: '305744f2-b590-4f82-8a29-35b5f9354d8f',
  role: 'channelPartner',
  name: 'avpn',
  email: 'avpn.com',
  url: 'avpn.outcomex.com',
  preferred_location: preferredLocation,
  impact_area_info: impactAreaInfoData,
  beneficiary_info: beneficiaryInfoData,
});

function filterImpactAreas(setOne, setTwo) {
  const filteredData = setOne.filter((item) => {
    const foundInPrimary = setTwo.some(
      (twoItem) =>
        twoItem.primary_impact_area_info.program_primary_impact_area ===
        item.title
    );
    const foundInSecondary = setTwo.some((twoItem) =>
      twoItem.secondary_impact_area_names !== null
        ? twoItem.secondary_impact_area_names.includes(item.title)
        : false
    );
    return foundInPrimary || foundInSecondary;
  });
  return filteredData;
}

function filterBeneficiaryInfo(beneficiaryInfoData, allProgramsData) {
  const beneficiaryData = beneficiaryInfoData.filter((data) =>
    allProgramsData.some((item) => item.beneficiary_type.includes(data.type))
  );
  const types = beneficiaryData.map(({ type }) => type);
  return beneficiaryData.filter(
    ({ type }, index) => !types.includes(type, index + 1)
  );
}

function getAllLocations(allProgramsData) {
  let allLocations = new Set();
  allProgramsData.forEach((program) => {
    program.location.forEach((location) => {
      allLocations.add({
        country: location.country,
        regions: null,
      });
    });
  });
  allLocations = Array.from(allLocations);
  const countries = allLocations.map(({ country }) => country);
  return allLocations.filter(
    ({ country }, index) => !countries.includes(country, index + 1)
  );
}

const seedChannelPartner = async (client) => {
  try {
    const cosmosDb = await getSecretFromKeyVault(COSMOS_DB);
    const database = client.database(cosmosDb);
    const channelPartnerContainer = database.container('channelPartner');
    const allDefaultData = await getDefaultDataSeeder();
    const allProgramsData = await getAllPrograms();
    const impactAreaInfoData = await getImpactAreaInfo(allDefaultData);
    const beneficiaryInfoData = await getBeneficiaryInfo(allDefaultData);
    const allLocations = getAllLocations(allProgramsData);

    const filteredImpactData = filterImpactAreas(
      impactAreaInfoData,
      allProgramsData
    );
    const filteredBeneficiaryData = filterBeneficiaryInfo(
      beneficiaryInfoData,
      allProgramsData
    );
    const channelPartnerEntry = createChannelPartnerItem(
      filteredImpactData,
      filteredBeneficiaryData,
      allLocations
    );
    await channelPartnerContainer.items.upsert(channelPartnerEntry);
  } catch (e) {
    // console.log(e);
    throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
  }
};
module.exports = { seedChannelPartner };
