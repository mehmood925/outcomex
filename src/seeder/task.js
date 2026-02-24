const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const {
  COSMOS_DB,
  APPROVE_ORGANISATION,
  IG_GET_PROGRAM_API,
  SELLER_USER_TYPE,
  APPROVED,
} = require('../constant/constants');
const { TASK } = require('../constant/containers');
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
        reject(error);
      });
  });

const seedTask = async (client) => {
  const cosmosDb = await getSecretFromKeyVault(COSMOS_DB);
  const database = client.database(cosmosDb);
  const container = database.container(TASK);
  const apiUrl = await getSecretFromKeyVault(IG_GET_PROGRAM_API);
  const organisations = await getOrganisations(apiUrl);
  const tasks = organisations.map((org) => ({
    id: uuidv4(),
    assignee: '',
    created_by: '',
    updated_by: '',
    organisation: {
      id: org.organizationid,
      title: org.organization_name,
      type: SELLER_USER_TYPE,
      is_deleted: false,
    },
    type: APPROVE_ORGANISATION,
    task_open_date: new Date(Date.now()),
    status: APPROVED,
    last_updated_date: new Date(Date.now()),
    invoice_doc: '',
  }));

  await Promise.all(
    tasks.map(async (item) => {
      await container.items.upsert(item);
    })
  );
};

module.exports = { seedTask };
