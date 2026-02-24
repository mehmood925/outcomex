const express = require('express');
const OrderController = require('../controller/order');
const OrderValidation = require('../validations/order');
const validationMiddleware = require('../middleware/validation');
const { strictAuthMiddleware, authMiddleware } = require('../middleware/auth');
const TaskController = require('../controller/task');

const orderRouter = express.Router();

const {
  OX_ADMIN_TYPE,
  BUYER_USER_TYPE,
  SELLER_USER_TYPE,
} = require('../constant/constants');
const {
  organisationValidationMiddleware,
} = require('../middleware/organisationValidation');
const {
  organisationExpirationMiddleware,
} = require('../middleware/orgnisationExpiration');

orderRouter.get(
  '/get-list-order-history-filters',
  authMiddleware,
  organisationValidationMiddleware,
  OrderController.filtersListOrderHistory
);

orderRouter.post(
  '/search-or-filter-or-list-order-history',
  authMiddleware,
  validationMiddleware(OrderValidation.searchOrFilterOrlistOrderHistory),
  organisationValidationMiddleware,
  OrderController.listOrderHistory
);

orderRouter.get(
  '/admin/get-list-all-transactions-filters',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  OrderController.getAllTransactionsFiltersAdmin
);

orderRouter.post(
  '/admin/search-or-filter-or-list-all-transactions',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrderValidation.searchOrFilterOrListAllTransactions),
  OrderController.searchOrFilterOrListAllTransactions
);

orderRouter.post(
  '/place-order',
  authMiddleware,
  validationMiddleware(OrderValidation.placeOrder),
  organisationValidationMiddleware,
  organisationExpirationMiddleware,
  OrderController.placeOrder
);

orderRouter.get(
  '/admin/view-transaction-details',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrderValidation.viewTransactionDetails),
  OrderController.viewTransactionDetails
);

orderRouter.post(
  '/admin/update-transaction',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrderValidation.updateOrder),
  TaskController.updateTxn
);

orderRouter.get(
  '/admin/list-program-transactions',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrderValidation.viewTransactionDetails),
  OrderController.listProgramTransactions
);

orderRouter.get(
  '/list-all-transaction-programs',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  OrderController.listAllTxnPrograms
);

orderRouter.post(
  '/list-all-transactions-for-csv',
  strictAuthMiddleware([OX_ADMIN_TYPE, BUYER_USER_TYPE]),
  OrderController.listAllTransactionsForCSV
);

orderRouter.post(
  '/admin/transfer-outcomes',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  validationMiddleware(OrderValidation.transferOutcomes),
  OrderController.transferOutcomes
);

orderRouter.post(
  '/seller/search-or-filter-list-all-transactions',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  organisationValidationMiddleware,
  validationMiddleware(OrderValidation.searchOrFilterOrListSellerTransactions),
  OrderController.searchOrFilterOrListSellerTransactions
);

orderRouter.get(
  '/seller/transaction-filters',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  organisationValidationMiddleware,
  OrderController.getFiltersForSellerTransactions
);

orderRouter.get(
  '/seller/view-seller-transaction-details',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  organisationValidationMiddleware,
  validationMiddleware(OrderValidation.viewTransactionDetails),
  OrderController.viewSellerTransactionDetails
);

orderRouter.get(
  '/seller/dashboard-stats',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  organisationValidationMiddleware,
  OrderController.sellerDashboardData
);

orderRouter.get(
  '/seller/list-program-transactions',
  strictAuthMiddleware([SELLER_USER_TYPE]),
  validationMiddleware(OrderValidation.viewTransactionDetails),
  OrderController.listSellerProgramTransactions
);

orderRouter.get(
  '/get-transaction-for-csv',
  strictAuthMiddleware([OX_ADMIN_TYPE, BUYER_USER_TYPE]),
  validationMiddleware(OrderValidation.getTransactionForCsv),
  OrderController.getTransactionForCSV
);
module.exports = orderRouter;
