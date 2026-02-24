const { CosmosClient } = require('@azure/cosmos');
const container = require('../constant/containers');
const organisationProgram = require('../models/buyerOrganisationProgram');
const portfolio = require('../models/portfolio');
const order = require('../models/order');
const task = require('../models/task');
const program = require('../models/program');
const user = require('../models/user');
const organisation = require('../models/organisation');
const channelPartner = require('../models/channelPartner');
const defaultData = require('../models/defaultData');
const notification = require('../models/notification');
const outcome = require('../models/outcome');

const {
  COSMOS_PRIMARY_KEY,
  COSMOS_HOST,
  COSMOS_DB,
} = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

async function runMigration() {
  try {
    const endpoint = await getSecretFromKeyVault(COSMOS_HOST);
    const key = await getSecretFromKeyVault(COSMOS_PRIMARY_KEY);
    const client = new CosmosClient({
      endpoint,
      key,
    });
    const databaseId = await getSecretFromKeyVault(COSMOS_DB);
    const { database } = await client.databases.createIfNotExists({
      id: databaseId,
    });

    const containers = [
      {
        id: container.BUYER_ORGANISATION_PROGRAM,
        partitionKey: { paths: ['/id'] },
        indexingPolicy: {
          indexingMode: 'consistent',
          automatic: true,
          includePaths: [
            {
              path: '/*',
            },
          ],
          compositeIndexes: [
            [
              {
                path: '/program/beneficiary_type',
                indexes: [{ kind: 'Hash' }],
              },
              {
                path: '/program/program_primary_impact_area',
                indexes: [{ kind: 'Hash' }],
              },
              {
                path: '/program/location/country',
                indexes: [{ kind: 'Hash' }],
              },
              {
                path: '/program/program_primary_outcome_name',
                indexes: [{ kind: 'Hash' }],
              },
              {
                path: '/program/portfolio/id',
                indexes: [{ kind: 'Hash' }],
              },
              {
                path: '/program/id',
                indexes: [{ kind: 'Hash' }],
              },
            ],
            [
              {
                path: '/program/beneficiary_age_percentage/key',
                indexes: [{ kind: 'Hash' }],
              },
              {
                path: '/program/beneficiary_other_percentage/key',
                indexes: [{ kind: 'Hash' }],
              },
              {
                path: '/program/beneficiary_gender_percentage/key',
                indexes: [{ kind: 'Hash' }],
              },
              { path: '/program/title', indexes: [{ kind: 'Hash' }] },
              {
                path: '/program/producer_organisation/annualRevenue',
                indexes: [{ kind: 'Hash' }],
              },
              {
                path: '/program/producer_organisation/footprint',
                indexes: [{ kind: 'Hash' }],
              },
            ],
          ],
        },
        maxThroughput: 1000,
        autoUpgradePolicy: {
          throughputPolicy: {
            incrementPercent: 15,
          },
        },
        schema: organisationProgram,
      },
      {
        id: container.PORTFOLIO,
        partitionKey: { paths: ['/id'] },
        indexingPolicy: {
          indexingMode: 'consistent',
          automatic: true,
          includePaths: [
            {
              path: '/*',
            },
          ],
        },
        maxThroughput: 1000,
        autoUpgradePolicy: {
          throughputPolicy: {
            incrementPercent: 15,
          },
        },
        schema: portfolio,
      },
      {
        id: container.PROGRAM,
        partitionKey: { paths: ['/id'] },
        indexingPolicy: {
          indexingMode: 'consistent',
          automatic: true,
          includePaths: [
            {
              path: '/*',
            },
          ],
          compositeIndexes: [
            [
              {
                path: '/primary_impact_area_info/program_primary_impact_area',
                indexes: [{ kind: 'Hash' }],
              },
              {
                path: '/primary_impact_area_info/program_primary_focus_area',
                indexes: [{ kind: 'Hash' }],
              },
              { path: '/organisation/title', indexes: [{ kind: 'Hash' }] },
              {
                path: '/primary_outcome_info/program_primary_outcome_name',
                indexes: [{ kind: 'Hash' }],
              },
              {
                path: '/secondary_outcome_info/secondary_outcome_name',
                indexes: [{ kind: 'Hash' }],
              },
              { path: '/location/country', indexes: [{ kind: 'Hash' }] },
              { path: '/title', indexes: [{ kind: 'Hash' }] },
              {
                path: '/program_dates/start_date',
                indexes: [{ kind: 'Range' }],
              },
            ],
          ],
        },
        maxThroughput: 1000,
        autoUpgradePolicy: {
          throughputPolicy: {
            incrementPercent: 15,
          },
        },
        schema: program,
      },
      {
        id: container.ORGANISATION,
        partitionKey: { paths: ['/id'] },
        indexingPolicy: {
          automatic: true,
          indexingPolicy: {
            indexingMode: 'consistent',
            includedPaths: [{ path: '/*' }],
          },
        },
        maxThroughput: 1000,
        autoUpgradePolicy: {
          throughputPolicy: {
            incrementPercent: 15,
          },
        },
        schema: organisation,
      },
      {
        id: container.USER,
        partitionKey: { paths: ['/id'] },
        indexingPolicy: {
          automatic: true,
          indexingPolicy: {
            indexingMode: 'consistent',
            includedPaths: [{ path: '/*' }],
          },
        },
        maxThroughput: 1000,
        autoUpgradePolicy: {
          throughputPolicy: {
            incrementPercent: 15,
          },
        },
        schema: user,
      },
      {
        id: container.CHANNEL_PARTNER,
        partitionKey: { paths: ['/id'] },
        indexingPolicy: {
          automatic: true,
          indexingMode: 'consistent',
          includedPaths: [{ path: '/*' }],
        },
        maxThroughput: 1000,
        autoUpgradePolicy: {
          throughputPolicy: {
            incrementPercent: 15,
          },
        },
        schema: channelPartner,
      },
      {
        id: container.TASK,
        partitionKey: { paths: ['/id'] },
        indexingPolicy: {
          indexingMode: 'consistent',
          automatic: true,
          includedPaths: [{ path: '/*' }],
        },
        maxThroughput: 1000,
        autoUpgradePolicy: {
          throughputPolicy: {
            incrementPercent: 15,
          },
        },
        schema: task,
      },
      {
        id: container.ORDER,
        partitionKey: { paths: ['/id'] },
        indexingPolicy: {
          indexingMode: 'consistent',
          automatic: true,
          includePaths: [
            {
              path: '/*',
            },
          ],
          compositeIndexes: [
            [
              {
                path: '/program/organisation/title',
                indexes: [{ kind: 'Hash' }],
              },
              {
                path: '/program/program_primary_outcome_name',
                indexes: [{ kind: 'Hash' }],
              },
              { path: '/program/title', indexes: [{ kind: 'Hash' }] },
              { path: '/status', indexes: [{ kind: 'Hash' }] },
              { path: '/order_date', indexes: [{ kind: 'Range' }] },
              { path: '/settlement_date', indexes: [{ kind: 'Range' }] },
              { path: '/program/cpo', indexes: [{ kind: 'Hash' }] },
            ],
          ],
        },
        maxThroughput: 1000,
        autoUpgradePolicy: {
          throughputPolicy: {
            incrementPercent: 15,
          },
        },
        schema: order,
      },
      {
        id: container.DEFAULT_DATA,
        partitionKey: { paths: ['/id'] },
        indexingPolicy: {
          indexingMode: 'consistent',
          includedPaths: [{ path: '/*' }],
        },
        maxThroughput: 1000,
        autoUpgradePolicy: {
          throughputPolicy: {
            incrementPercent: 15,
          },
        },
        schema: defaultData,
      },
      {
        id: container.NOTIFICATION,
        partitionKey: { paths: ['/id'] },
        indexingPolicy: {
          indexingMode: 'consistent',
          includedPaths: [{ path: '/*' }],
        },
        maxThroughput: 1000,
        autoUpgradePolicy: {
          throughputPolicy: {
            incrementPercent: 15,
          },
        },
        schema: notification,
      },
      {
        id: container.OUTCOME,
        partitionKey: { paths: ['/id'] },
        indexingPolicy: {
          indexingMode: 'consistent',
          includedPaths: [{ path: '/*' }],
        },
        maxThroughput: 1000,
        autoUpgradePolicy: {
          throughputPolicy: {
            incrementPercent: 15,
          },
        },
        schema: outcome,
      },
    ];

    await Promise.all(
      containers.map(async (containerConfig) => {
        await client
          .database(database.id)
          .containers.createIfNotExists(containerConfig);
      })
    );

    // console.log('Migration completed successfully.');
  } catch (error) {
    // console.error('Migration failed:', error);
  }
}

runMigration();
