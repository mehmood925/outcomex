const axios = require('axios');
const { COSMOS_DB, IG_GET_PROGRAM_API } = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

const getOrganisations = (apiUrl) =>
  new Promise((resolve, reject) => {
    axios
      .post(apiUrl)
      .then((response) => {
        if (response?.data && response.data.length > 0) {
          resolve(response?.data);
        } else {
          reject(response);
        }
      })
      .catch((error) => {
        // console.log('## Error in get organisations from IG ##');
        reject(error);
      });
  });
const seedUser = async (client) => {
  try {
    const apiUrl = await getSecretFromKeyVault(IG_GET_PROGRAM_API);
    const organisations = await getOrganisations(apiUrl);
    const cosmosDb = await getSecretFromKeyVault(COSMOS_DB);
    const database = client.database(cosmosDb);
    const container = database.container('user');
    let promiseList = [];
    promiseList = organisations.map(
      (organisationIterator) =>
        /* eslint-disable no-async-promise-executor */
        new Promise(async (resolve) => {
          const item = {
            id: organisationIterator.legal_id,
            role: 'seller',
            organisation: {
              id: JSON.stringify(organisationIterator.organizationid),
              title: organisationIterator.organization_name,
              description: organisationIterator.organization_description,
              is_deleted: false,
            },
            ig_id: organisationIterator.organization_uuid,
            name: organisationIterator.contact_name,
            email: organisationIterator.contact_email,
            status: 'active',
            type: 'producer',
            footprint: 'Multinational',
            annual_revenue: 90000,
            joined_date: new Date(),
            is_verified: true,
            is_deleted: false,
          };
          await container.items.upsert(item);
          resolve();
        })
    );
    await Promise.all(promiseList);
    // console.log('User seeded(Seller Type)');
  } catch (e) {
    // console.log(e);
  }
};
module.exports = { seedUser };
