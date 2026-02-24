jest.mock('redis', () => jest.requireActual('redis-mock'));
jest.mock('@azure/identity', () => ({
  ClientSecretCredential: jest.fn(),
}));
jest.mock('@azure/cosmos', () => ({
  CosmosClient: jest.fn(),
  ConnectionMode: jest.fn(),
}));
jest.mock('@azure/keyvault-secrets', () => ({
  SecretClient: jest.fn(),
}));
jest.mock('@azure/communication-email', () => ({
  EmailClient: jest.fn(),
}));
