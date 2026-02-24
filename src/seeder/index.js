const { CosmosClient } = require('@azure/cosmos');
const { seedPrograms } = require('./program');
const { seedImpactAreaInfo } = require('./impactAreaInfo');
const { seedBeneficiaryInfo } = require('./beneficiaryInfo');
const { seedOutcome } = require('./outcome');
const { seedEntityTypes } = require('./entityTypes');
const { seedOrganisations } = require('./organisation');
const { seedChannelPartner } = require('./channelPartner');
const { seedUser } = require('./user');
const { seedPermissions } = require('./permission');
const { seedRole } = require('./role');
const { seedAdminUsers } = require('./adminUser');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const { COSMOS_PRIMARY_KEY, COSMOS_HOST } = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');
const { seedCountry } = require('./country');
const { seedTask } = require('./task');
const { seedAdditionalPrograms } = require('./additionalProgram');

try {
  (async () => {
    const endpoint = await getSecretFromKeyVault(COSMOS_HOST);
    const key = await getSecretFromKeyVault(COSMOS_PRIMARY_KEY);
    const client = new CosmosClient({
      endpoint,
      key,
    });
    await seedOutcome(client);
    await seedImpactAreaInfo(client);
    await seedBeneficiaryInfo(client);
    await seedEntityTypes(client);
    await seedOrganisations(client);
    await seedUser(client);
    await seedRole(client);
    await seedPermissions(client);
    await seedChannelPartner(client);
    await seedPrograms(client);
    await seedCountry(client);
    await seedAdminUsers(client);
    await seedTask(client);
    await seedAdditionalPrograms(client);
  })();
} catch (e) {
  throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
}
