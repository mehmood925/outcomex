const OrderDal = require('../dal/order');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const ProgramService = require('./program');
const OrderPerProgram = require('../models/orderPerProgram');

class OrderService {
  static async listOrderHistory(
    organisationId,
    pageSize,
    pageNumber,
    searchKey,
    filters
  ) {
    const result = await OrderDal.listOrderHistory(
      organisationId,
      pageSize,
      pageNumber,
      searchKey,
      filters
    );
    return result;
  }

  static async filtersListOrderHistory(organisationId) {
    const orders = await OrderDal.filtersListOrderHistory(organisationId);
    const { producers, statuses } =
      OrderService.mapDistinctOrderFilterData(orders);
    return {
      producers: [...producers],
      statuses: [...statuses],
    };
  }

  static mapDistinctOrderFilterData(orders) {
    const producers = new Set();
    const statuses = new Set();

    orders?.forEach((order) => {
      if (order?.impact_producer && order?.impact_producer !== null) {
        producers.add(order.impact_producer);
      }
      if (order?.status && order?.status !== null) {
        statuses.add(order.status);
      }
    });

    return { producers, statuses };
  }

  static async placeOrder(orderDetail) {
    const result = await OrderDal.create(orderDetail);
    return result;
  }

  static async getAllTransactionsFiltersAdmin() {
    const orders = await OrderDal.getAllTransactionsFiltersAdmin();
    const { buyerNames, sellerNames, orderStatuses } =
      OrderService.mapDistinctOrderFilterDataAdmin(orders);
    return {
      buyerNames: [...buyerNames],
      sellerNames: [...sellerNames],
      orderStatuses: [...orderStatuses],
    };
  }

  static mapDistinctOrderFilterDataAdmin(orders) {
    const buyerNames = new Set();
    const sellerNames = new Set();
    const orderStatuses = new Set();

    orders?.forEach((order) => {
      if (order?.buyer_name && order?.buyer_name !== null) {
        buyerNames.add(order.buyer_name);
      }
      if (order?.impact_producer && order?.impact_producer !== null) {
        sellerNames.add(order.impact_producer);
      }
      if (order?.status && order?.status !== null) {
        orderStatuses.add(order.status);
      }
    });

    return { buyerNames, sellerNames, orderStatuses };
  }

  static async searchOrFilterOrListAllTransactions(params) {
    const result = await OrderDal.searchOrFilterOrListAllTransactions(params);
    return result;
  }

  static async averageTransactionSize() {
    const result = await OrderDal.averageOrderTransactionSize();
    return result[0]?.sumOfAllPurchaseOrders && result[0]?.numberOfOrders
      ? result[0].sumOfAllPurchaseOrders / result[0].numberOfOrders
      : 0;
  }

  static async viewTransactionDetails(params) {
    const result = await OrderDal.viewTransactionDetails(params);
    if (!result) throw new CustomError(ERROR_CODES.NOT_FOUND);
    return result;
  }

  static async updateOrderStatus(params) {
    const result = await OrderDal.updateOrderStatus(params);
    return result;
  }

  static async getByIndex(parameter, value) {
    const result = await OrderDal.getByIndex(parameter, value);
    return result;
  }

  static async listAllOrdersByOrganisationId(organisationId) {
    const result = await OrderDal.getByOrganisationId(organisationId);
    return result;
  }

  static async softDeleteOrganisation(orderId) {
    try {
      await OrderDal.updateByPatch(
        orderId,
        'user_organisation/is_deleted',
        true
      );
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async listAllTransactionsContainer() {
    const result = await OrderDal.listAllTransactionsContainer();
    return result;
  }

  static async listAllTransactionsForCSV() {
    const result = await OrderDal.listAllTransactionsForCSV();
    return result;
  }

  static async searchOrFilterOrListAllSellerTransactions(
    sellerOrganisationId,
    searchKey,
    filters,
    continuationToken,
    pageSize
  ) {
    const result = await OrderDal.searchOrFilterOrListAllSellerTransactions(
      sellerOrganisationId,
      searchKey,
      filters,
      continuationToken,
      pageSize
    );
    return result;
  }

  static async sellerDashBoardData(sellerOrganisationId) {
    const allSellerOrganisationOrders =
      await OrderDal.sellerDashBoardData(sellerOrganisationId);
    const {
      numberOfBuyers,
      numberOfOutcomesSold,
      valueOfOutcomesSold,
      programData,
    } = await OrderService.generateStatsFromSellerOrders(
      allSellerOrganisationOrders,
      sellerOrganisationId
    );

    return {
      stats: {
        numberOfBuyers,
        numberOfOutcomesSold,
        valueOfOutcomesSold,
      },
      programData,
    };
  }

  static async generateStatsFromSellerOrders(
    allSellerOrganisationOrders,
    sellerOrganisationId
  ) {
    const buyers = new Set();
    let valueOfOutcomesSold = 0;
    let numberOfOutcomesSold = 0;
    const programs = {};
    const programIds = new Set();
    const allSellerPrograms =
      await ProgramService.getOrganisationPrograms(sellerOrganisationId);

    allSellerOrganisationOrders?.forEach((eachOrder) => {
      programIds.add(eachOrder.program_id);
    });
    const allListedProgramsFromDB =
      programIds.size > 0
        ? await ProgramService.getSellerProgramsById(
            Array.from(programIds),
            sellerOrganisationId
          )
        : {};
    allSellerOrganisationOrders?.forEach((eachOrder) => {
      const program = allListedProgramsFromDB?.find(
        (p) => p.title === eachOrder.program_title
      );
      if (program) {
        buyers.add(eachOrder?.buyer_id);
        numberOfOutcomesSold += eachOrder?.units_purchased;
        valueOfOutcomesSold += eachOrder?.units_purchased * eachOrder?.ppo;
        OrderService.groupDataOnProgramTitleProcessor(programs, eachOrder);
      }
    });
    const programData = programs
      ? Object?.keys(programs)
          .map((programKey) => {
            const program = allListedProgramsFromDB?.find(
              (p) => p.title === programKey
            );
            if (program) {
              const orders = programs[programKey];
              return new OrderPerProgram(program, programKey, orders);
            }
            return null;
          })
          .filter(Boolean)
      : [];
    if (programData && programData.length > 0) {
      allSellerPrograms?.forEach((program) => {
        if (programData?.find((p) => p.programName !== program.title)) {
          programData.push(new OrderPerProgram(program, program.title, []));
        }
      });
    } else {
      allSellerPrograms?.forEach((program) => {
        programData.push(new OrderPerProgram(program, program.title, []));
      });
    }
    return {
      numberOfBuyers: buyers.size,
      numberOfOutcomesSold,
      valueOfOutcomesSold,
      programData,
    };
  }

  static groupDataOnProgramTitleProcessor(programsArray, eachOrder) {
    if (!programsArray[eachOrder.program_title]) {
      programsArray[eachOrder.program_title] = [];
    }
    eachOrder = {
      ...eachOrder,
      total_amount: eachOrder.ppo * eachOrder.units_purchased,
    };
    programsArray[eachOrder.program_title].push(eachOrder);
  }

  static async getSellerTransactionFilters(sellerOrganisationId) {
    const sellerTransactions =
      await OrderDal.getSellerTransactionFilters(sellerOrganisationId);
    const { status, orderDate } =
      OrderService.mapDistinctSellerTransactionFilterData(sellerTransactions);
    return {
      status: [...status],
      orderDate: [...orderDate],
    };
  }

  static mapDistinctSellerTransactionFilterData(sellerTransactions) {
    const status = new Set();
    const orderDate = new Set();
    sellerTransactions?.forEach((sellerTransaction) => {
      if (sellerTransaction?.status && sellerTransaction?.status !== null) {
        status.add(sellerTransaction.status);
      }
      if (
        sellerTransaction?.order_date &&
        sellerTransaction?.order_date !== null
      ) {
        orderDate.add(sellerTransaction.order_date);
      }
    });
    return { status, orderDate };
  }

  static async viewSellerTransactionDetails(params) {
    const result = await OrderDal.viewSellerTransactionDetails(params);
    if (!result) throw new CustomError(ERROR_CODES.NOT_FOUND);
    return result;
  }

  static async getLastPurchaseDate(sellerOrganisationId, programIds) {
    const result = await OrderDal.sellerOrganisationLastPurchaseDate(
      sellerOrganisationId,
      programIds
    );
    if (!result) throw new CustomError(ERROR_CODES.NOT_FOUND);
    const latestOrderDates = result.reduce((acc, order) => {
      if (!acc[order.program_id] || order.order_date > acc[order.program_id]) {
        acc[order.program_id] = order.order_date;
      }
      return acc;
    }, {});
    return latestOrderDates;
  }

  static async getTransactionForCSV(id) {
    const result = await OrderDal.getTransactionForCsv(id);
    if (!result) throw new CustomError(ERROR_CODES.NOT_FOUND);
    return result;
  }
}
module.exports = OrderService;
