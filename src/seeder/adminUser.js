const bcrypt = require('bcrypt');
const { getAdminUsers } = require('../data/text/adminUsers');
const { COSMOS_DB } = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

const seedAdminUsers = async (client) => {
  try {
    const cosmosDB = await getSecretFromKeyVault(COSMOS_DB);
    const allAdminUsers = await getAdminUsers();
    const database = client.database(cosmosDB);
    const container = database.container('user');
    const promiseList = allAdminUsers.map(async (eachAdminUser) => {
      eachAdminUser.password = await bcrypt.hash(eachAdminUser.password, 10);
      try {
        await container.items.upsert(eachAdminUser);
      } catch (e) {
        // console.log(e);
      }
    });
    await Promise.all(promiseList);
    // console.log('Admin Users Seeded');
  } catch (e) {
    // console.log(e);
  }
};

module.exports = { seedAdminUsers };
