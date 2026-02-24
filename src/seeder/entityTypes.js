const path = require('path');
const xlsx = require('xlsx');
const { v4: uuidv4 } = require('uuid');
const container = require('../constant/containers');
const { COSMOS_DB } = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

const seedEntityTypes = async (client) => {
  const cosmosDb = await getSecretFromKeyVault(COSMOS_DB);
  const database = client.database(cosmosDb);
  const outcomeContainer = database.container(container.DEFAULT_DATA);
  try {
    const entityTypes = [];

    const workbook = xlsx.readFile(
      path.join(
        __dirname,
        '../',
        '../',
        '/src/data/sheets/buyerEntityTypes.xlsx'
      )
    );
    const sheet = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheet];

    const data = xlsx.utils.sheet_to_json(worksheet, { header: 0 });
    data.forEach((entry) => {
      if (entry.Vertical) {
        entityTypes.push({
          id: uuidv4(),
          name: entry.EntityType,
          entity_values: entry.Vertical,
        });
      }
    });
    entityTypes.sort((a, b) => a.name.localeCompare(b.name));
    const result = Object.values(
      entityTypes.reduce((acc, obj) => {
        if (!acc[obj.name]) {
          acc[obj.name] = {
            id: obj.id,
            name: obj.name,
            entity_values: [obj.entity_values],
          };
        } else {
          acc[obj.name].entity_values.push(obj.entity_values);
        }
        return acc;
      }, {})
    );

    const entityTypesData = await outcomeContainer.items
      .query(`SELECT * FROM ${container.DEFAULT_DATA}`)
      .fetchAll();
    const entityTypesResources = entityTypesData.resources;

    if (entityTypesResources.length === 0) {
      await outcomeContainer.items.upsert({
        id: uuidv4(),
        key: 'entityType',
        data: result,
      });
      // console.log('entityType seeded');
    } else {
      const isSeeded = entityTypesResources.some(
        (item) => item.key === 'entityType'
      );
      if (!isSeeded) {
        await outcomeContainer.items.upsert({
          id: uuidv4(),
          key: 'entityType',
          data: result,
        });
        // console.log('entityType seeded');
      }
    }
  } catch (error) {
    // console.error('Error seeding entityType:', error);
  }
};

module.exports = { seedEntityTypes };
