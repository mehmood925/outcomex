const path = require('path');
const xlsx = require('xlsx');
const container = require('../constant/containers');
const { COSMOS_DB } = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

function splitType(entry) {
  const types = entry.type.split(';').map((type) => type.trim());
  return types.map((type) => ({
    ...entry,
    type,
  }));
}

const seedBeneficiaryInfo = async (client) => {
  const cosmosDb = await getSecretFromKeyVault(COSMOS_DB);
  const database = client.database(cosmosDb);
  const containerData = database.container(container.DEFAULT_DATA);
  try {
    let beneficiaryInfo = [];

    const beneficiary = xlsx.readFile(
      path.join(__dirname, '../', '../', '/src/data/sheets/beneficiary.xlsx')
    );
    const sheet1 = beneficiary.SheetNames[0];
    const beneficiaryWorksheet = beneficiary.Sheets[sheet1];
    const beneficiaryInfoData = xlsx.utils.sheet_to_json(beneficiaryWorksheet, {
      header: 0,
    });
    const beneficiaryInfoMap = beneficiaryInfoData.reduce((map, item) => {
      const classification = item.Category;
      if (!map.has(classification)) {
        map.set(classification, {
          type: item['Beneficiary Type'],
          classification,
          sub_classifications: [],
        });
      }
      map.get(classification).sub_classifications.push(item.Tag);
      return map;
    }, new Map());
    beneficiaryInfo = Array.from(beneficiaryInfoMap.values());

    const modifiedBeneficiaryInfo = [];

    beneficiaryInfo.forEach((entry) => {
      if (entry.type.includes(';')) {
        const splitEntries = splitType(entry);
        splitEntries.forEach((splitEntry) =>
          modifiedBeneficiaryInfo.push(splitEntry)
        );
      } else {
        modifiedBeneficiaryInfo.push(entry);
      }
    });

    const beneficiaryData = await containerData.items
      .query(`SELECT * FROM ${container.DEFAULT_DATA}`)
      .fetchAll();
    const beneficryInfo = beneficiaryData.resources;

    if (beneficryInfo?.length === 0) {
      await containerData.items.upsert({
        key: 'beneficiaryInfo',
        data: modifiedBeneficiaryInfo,
      });
      // console.log('beneficiaryInfo seeded');
    } else {
      const isSeeded = beneficryInfo.some(
        (item) => item.key === 'beneficiaryInfo'
      );
      if (!isSeeded) {
        await containerData.items.upsert({
          key: 'beneficiaryInfo',
          data: modifiedBeneficiaryInfo,
        });
        // console.log('beneficiaryInfo seeded');
      }
    }
  } catch (error) {
    // console.error('Error seeding beneficiaryInfo:', error);
  }
};

module.exports = { seedBeneficiaryInfo };
