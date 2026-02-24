require('dotenv').config();
const { SecretClient } = require('@azure/keyvault-secrets');
const { ClientSecretCredential } = require('@azure/identity');
const logger = require('./logger');

const keyVaultUrl = process.env.KEY_VAULT_URL;

const credentials = new ClientSecretCredential(
  process.env.TENANT_ID,
  process.env.CLIENT_ID,
  process.env.CLIENT_SECRET
);

const secretClient = new SecretClient(keyVaultUrl, credentials);

async function getSecretFromKeyVault(secretName) {
  try {
    const secret = await secretClient.getSecret(secretName);
    return secret.value;
  } catch (error) {
    logger.error(
      `Error retrieving secret "${secretName}" from Azure Key Vault:`,
      error.message
    );
    throw error;
  }
}

module.exports = {
  getSecretFromKeyVault,
};
