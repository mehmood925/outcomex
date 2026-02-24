const path = require('path');
const xlsx = require('xlsx');
const container = require('../constant/containers');
const { COSMOS_DB } = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

const seedImpactAreaInfo = async (client) => {
  const cosmosDb = await getSecretFromKeyVault(COSMOS_DB);
  const database = client.database(cosmosDb);
  const containerOutcome = database.container(container.DEFAULT_DATA);
  try {
    const impactAreas = [];
    const subImpactAreas = [];
    const workbook = xlsx.readFile(
      path.join(
        __dirname,
        '../',
        '../',
        '/src/data/sheets/outcomeSeederData.xlsx'
      )
    );
    const subimpactArea = workbook.SheetNames[1];
    const subimpactAreasSheet = workbook.Sheets[subimpactArea];
    const subimpactAreaData = xlsx.utils.sheet_to_json(subimpactAreasSheet, {
      header: 0,
    });

    subImpactAreas.push(
      ...subimpactAreaData.map((item) => ({
        id: item.genomeid,
        impactareaid: item.impactareaid,
        name: item.name,
        code: item.code,
        description: item.description,
      }))
    );

    subImpactAreas.sort((a, b) => a.id - b.id);

    const impactArea = workbook.SheetNames[0];
    const impactAreasSheet = workbook.Sheets[impactArea];
    const impactAreaData = xlsx.utils.sheet_to_json(impactAreasSheet, {
      header: 0,
    });

    impactAreas.push(
      ...impactAreaData.slice(0, 12).map((data) => ({
        id: data.impactareaid.toString(),
        title: data.name,
        code: data.code,
        description: data.description,
        subImpacts: subImpactAreas
          .filter((obj) => obj.impactareaid === data.impactareaid)
          .map((item) => ({
            id: item.id.toString(),
            title: item.name,
            code: item.code,
            description: item.description,
          })),
      }))
    );

    const impactAreaInfoData = await containerOutcome.items
      .query(`SELECT * FROM ${container.DEFAULT_DATA}`)
      .fetchAll();
    const impactAreaInfo = impactAreaInfoData.resources;

    if (impactAreaInfo?.length === 0) {
      await containerOutcome.items.upsert({
        key: 'impactAreaInfo',
        data: impactAreas,
      });
      // console.log('impactAreaInfo seeded');
    } else {
      const isSeeded = impactAreaInfo.some(
        (item) => item.key === 'impactAreaInfo'
      );
      if (!isSeeded) {
        await containerOutcome.items.upsert({
          key: 'impactAreaInfo',
          data: impactAreas,
        });
        // console.log('impactAreaInfo seeded');
      }
    }
  } catch (error) {
    // console.error('Error seeding ImpactAreaInfo:', error);
  }
};

module.exports = { seedImpactAreaInfo };
