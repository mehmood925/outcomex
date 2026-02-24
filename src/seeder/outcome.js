const path = require('path');
const xlsx = require('xlsx');
const container = require('../constant/containers');
const { COSMOS_DB } = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

const seedOutcome = async (client) => {
  const cosmosDb = await getSecretFromKeyVault(COSMOS_DB);
  const database = client.database(cosmosDb);
  const containerOutcome = database.container(container.OUTCOME);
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
    const exportv2 = workbook.SheetNames[8];
    const worksheet = workbook.Sheets[exportv2];

    const subimpactArea = workbook.SheetNames[1];
    const subimpactAreasSheet = workbook.Sheets[subimpactArea];
    const subimpactAreaData = xlsx.utils.sheet_to_json(subimpactAreasSheet, {
      header: 0,
    });

    subImpactAreas.push(
      ...subimpactAreaData.slice(0, 44).map((data) => ({
        id: data.genomeid,
        impactareaid: data.impactareaid,
        name: data.name,
        code: data.code,
        description: data.description,
      }))
    );

    subImpactAreas.sort((a, b) => a.id - b.id);

    const impactArea = workbook.SheetNames[0];
    const impactAreasSheet = workbook.Sheets[impactArea];
    const impactAreaData = xlsx.utils.sheet_to_json(impactAreasSheet, {
      header: 0,
    });

    impactAreas.push(
      ...impactAreaData.slice(0, 12).map((data) => {
        const filteredArray = subImpactAreas.filter(
          (obj) => obj.impactareaid === data.impactareaid
        );
        const subImpacts = filteredArray.map((item) => ({
          id: item.id.toString(),
          title: item.name,
          code: item.code,
          description: item.description,
        }));
        return {
          id: data.impactareaid.toString(),
          title: data.name,
          code: data.code,
          description: data.description,
          subImpacts,
        };
      })
    );

    const outcome = [];
    const data = xlsx.utils.sheet_to_json(worksheet, { header: 0 });

    outcome.push(
      ...data.slice(0, 677).map((dataItem) => {
        const filteredImpactAreas = impactAreas.filter(
          (obj) => obj.title === dataItem.impactarea
        );
        const filteredImpactArea = filteredImpactAreas[0];
        const impactAreaInfo = {
          id: filteredImpactArea.id,
          title: filteredImpactArea.title,
          code: filteredImpactArea.code,
          description: filteredImpactArea.description,
        };
        const filteredSubImpactAreas = subImpactAreas.filter(
          (obj) => obj.name === dataItem.genome
        );
        const filteredSubImpactArea = filteredSubImpactAreas[0];
        const subImpactAreaInfo = {
          id: filteredSubImpactArea.id,
          title: filteredSubImpactArea.name,
          code: filteredSubImpactArea.code,
          description: filteredSubImpactArea.description,
        };

        return {
          id: dataItem.outcomeid.toString(),
          title: dataItem.outcome,
          description: dataItem.outcomedescription,
          qualifiers: [dataItem.qualifier],
          definition: dataItem.definition,
          impactAreaInfo,
          subImpactAreaInfo,
        };
      })
    );

    outcome.sort((a, b) => a.title.localeCompare(b.title));

    const outcomeV2 = Object.values(
      outcome.reduce((acc, curr) => {
        if (!acc[curr.title]) {
          acc[curr.title] = {
            ...curr,
            impactAreaInfo: [
              {
                id: curr.impactAreaInfo.id,
                title: curr.impactAreaInfo.title,
                code: curr.impactAreaInfo.code,
                description: curr.impactAreaInfo.description,
                subImpacts: {
                  id: curr.subImpactAreaInfo.id,
                  title: curr.subImpactAreaInfo.title,
                  code: curr.subImpactAreaInfo.code,
                  description: curr.subImpactAreaInfo.description,
                },
              },
            ],
          };
        } else {
          acc[curr.title].impactAreaInfo.push({
            id: curr.impactAreaInfo.id,
            title: curr.impactAreaInfo.title,
            code: curr.impactAreaInfo.code,
            description: curr.impactAreaInfo.description,
            subImpacts: {
              id: curr.subImpactAreaInfo.id,
              title: curr.subImpactAreaInfo.title,
              code: curr.subImpactAreaInfo.code,
              description: curr.subImpactAreaInfo.description,
            },
          });
        }
        return acc;
      }, {})
    );

    const outcomev3 = outcomeV2.map((item) => {
      const uniqueImpactAreaInfo = Array.from(
        new Set(item.impactAreaInfo.map((impact) => impact.title))
      ).map((title) => ({
        id: item.impactAreaInfo.find((impact) => impact.title === title).id,
        title,
        code: item.impactAreaInfo.find((impact) => impact.title === title).code,
        description: item.impactAreaInfo.find(
          (impact) => impact.title === title
        ).description,
        subImpacts: item.impactAreaInfo
          .filter((impact) => impact.title === title)
          .map((impact) => impact.subImpacts),
      }));
      return {
        ...item,
        impactAreaInfo: uniqueImpactAreaInfo,
      };
    });

    outcomev3.sort((a, b) => a.id - b.id);

    outcomev3.forEach((item) => {
      delete item.subImpactAreaInfo;
    });

    const outcomeData = await containerOutcome.items
      .query(`SELECT * FROM ${container.OUTCOME}`)
      .fetchAll();
    const outcomes = outcomeData.resources;
    if (outcomes?.length === 0) {
      await Promise.all(
        outcomev3.map(async (item) => {
          await containerOutcome.items.upsert(item);
        })
      );
    }
  } catch (error) {
    /* error statement */
  }
};

module.exports = { seedOutcome };
