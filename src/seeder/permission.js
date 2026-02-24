const { v4: uuidv4 } = require('uuid');
const { COSMOS_DB } = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

const permissions = [
  // for buyer
  { id: 1, title: 'user/buyer-signup' },
  { id: 2, title: 'user/buyer-signin' },
  { id: 3, title: 'user/verify-buyer' },
  { id: 4, title: 'user/invite-users' },
  { id: 5, title: 'user/resend-link' },
  { id: 6, title: 'user/forgot-password' },
  { id: 7, title: 'user/reset-password' },
  { id: 8, title: 'organisation/save-organisation-info' },
  { id: 9, title: 'onboarding/update-onboarding-status' },
  { id: 10, title: 'organisation/get-organisation' },
  { id: 11, title: 'onboarding/save-focus-area' },
  { id: 12, title: 'onboarding/save-preference-location' },
  { id: 13, title: 'onboarding/save-additional-preference' },
  { id: 14, title: 'portfolio/list-buyer-portfolio' },
  { id: 15, title: 'buyer-org-program/get-buyer-dashboard-insights' },
  { id: 16, title: 'buyer-org-program/get-buyer-org-programs-stats' },
  { id: 17, title: 'program/all-programs' },
  { id: 18, title: 'order/list-order-history' },
  { id: 19, title: 'user/update-profile' },
  { id: 20, title: 'program/filter-programs' },
  { id: 21, title: 'program/all-preferred-programs' },
  { id: 22, title: 'program/search-programs' },
  { id: 23, title: 'program/single-program' },
  { id: 24, title: 'program/list-organisation-programs' },
  { id: 25, title: 'order/place-order' },
  { id: 26, title: 'portfolio/view-portfolio' },
  { id: 27, title: 'portfolio/create-portfolio' },
  { id: 28, title: 'portfolio/add-portfolio-impacts' },
  { id: 29, title: 'portfolio/add-portfolio-geography' },
  { id: 30, title: 'portfolio/add-portfolio-beneficiaries' },
  { id: 31, title: 'portfolio/add-portfolio-additional-preferences' },
  { id: 32, title: 'portfolio/list-available-programs' },
  { id: 33, title: 'buyer-org-program/filter-buyer-program' },
  { id: 34, title: 'buyer-org-program/report-csv-data' },
  { id: 35, title: 'user/delete-user' },
  { id: 36, title: 'user/update-organisation' },
  { id: 37, title: 'user/update-focus-area' },
  { id: 38, title: 'organisation/get-countries-and-entity-types' },
  { id: 39, title: 'onboarding/impact-strategy/save-beneficiary' },
  { id: 40, title: 'onboarding/impact-strategy/update-impact-strategy' },
  { id: 41, title: 'portfolio/update-portfolio' },
  { id: 42, title: 'portfolio/add-portfolio-program' },
  { id: 43, title: 'order/search-order-history' },
  { id: 44, title: 'user/admin/user-signin' },
  { id: 47, title: 'user/admin/user-invitation-signup' },
  { id: 48, title: 'admin/list-admins' },
  { id: 49, title: 'admin/view-task-detail' },
  { id: 50, title: 'task/admin/list-all-tasks' },
  { id: 51, title: 'task/admin/update-task' },
  { id: 52, title: 'task/admin/assign-task' },
  { id: 53, title: 'program/admin/search-or-get-all-programs' },
  { id: 54, title: 'organisation/admin/list-of-approved-organisations' },
  { id: 55, title: 'organisation/admin/get-organisation-stats' },
  { id: 56, title: 'organisation/admin/get-organisation-and-associated-users' },
  { id: 57, title: 'organisation/admin/update-org-status' },
  { id: 58, title: 'organisation/admin/delete-organisation' },
  { id: 59, title: 'order/admin/list-all-transactions' },
  { id: 60, title: 'order/admin/update-transaction' },
  { id: 61, title: 'order/list-program-transactions' },
  { id: 62, title: 'order/list-all-transaction-programs' },
  { id: 63, title: 'channel-partner/admin/get-all-channel-partners' },
  { id: 64, title: 'user/verify-invitation' },
  { id: 65, title: 'organisation/admin/update-status-of-buyer-organisation' },
  { id: 66, title: 'user/list-organisation-users' },
  { id: 67, title: 'organisation/admin/create-organisation' },
  { id: 68, title: 'task/admin/search-or-list-all-tasks' },
  { id: 69, title: 'task/admin/view-task-detail' },
  { id: 70, title: 'organisation/admin/search-or-list-all-organisations' },
  { id: 71, title: 'portfolio/admin/list-buyer-portfolio' },
  { id: 72, title: 'user/admin/list-admins' },
  { id: 73, title: 'portfolio/admin/list-all-portfolios-for-csv' },
  { id: 74, title: 'portfolio/admin/get-single-portfolio-for-csv' },
  { id: 75, title: 'order/admin/transfer-outcomes' },
];

const seedPermissions = async (client) => {
  const cosmosDb = await getSecretFromKeyVault(COSMOS_DB);
  const database = client.database(cosmosDb);
  const container = database.container('defaultData');
  await container.items.upsert({
    id: uuidv4(),
    key: 'permission',
    data: permissions,
  });
  // console.log('permissions seeded');
};

module.exports = { seedPermissions };
