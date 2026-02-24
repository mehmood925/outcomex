const { COSMOS_DB } = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');
const { getProgramsWithoutOrganisation } = require('../data/text/program');

const seedAdditionalPrograms = async (client) => {
  const cosmosDB = await getSecretFromKeyVault(COSMOS_DB);
  const database = client.database(cosmosDB);
  const container = database.container('program');
  const additionalPrograms = getProgramsWithoutOrganisation();
  const promiseList = additionalPrograms.map(async (program) => {
    await container.items.upsert(program);
  });

  await Promise.all(promiseList);
};

module.exports = { seedAdditionalPrograms };
