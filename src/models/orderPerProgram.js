class OrderPerProgram {
  constructor(currentProgramData, programName, orders) {
    this.programName = programName;
    this.orders = orders;
    this.totalOutcomesSold = this.calculateTotalOutcomesSold();
    this.totalOutcomesAchieved = this.calculateTotalOutcomesAchieved();
    this.programExpirationDate = this.getProgramExpirationDate();
    this.latestAndFirstOrderData = this.getDataFromFirstAndLatestOrder();
    this.programStatus = currentProgramData.status;
    this.initialUnits = this.getInitialUnits();
    this.programListingDate = currentProgramData.program_listing_date;
  }

  calculateTotalOutcomesSold() {
    return this?.orders?.reduce(
      (total, order) => total + order?.units_purchased,
      0
    );
  }

  calculateTotalOutcomesAchieved() {
    return this?.orders?.reduce(
      (total, order) => total + order?.outcome_achieved,
      0
    );
  }

  getProgramExpirationDate() {
    return this?.orders[0]?.program_expired_date;
  }

  getInitialUnits() {
    return this?.orders[0]?.initial_units;
  }

  getDataFromFirstAndLatestOrder() {
    const sortedOrders = this?.orders?.sort(
      (a, b) => new Date(b?.settlement_date) - new Date(a?.settlement_date)
    );
    return {
      latestOrderProgramDate: sortedOrders[0]?.order_date,
      latestOrderUnitsPurchased: sortedOrders[0]?.units_purchased,
      latestOrderBuyerName: sortedOrders[0]?.buyer_name,
      firstOrderProgramDate: sortedOrders[sortedOrders?.length - 1]?.order_date,
      firstOrderUnitsPurchased:
        sortedOrders[sortedOrders?.length - 1]?.units_purchased,
      firstOrderBuyerName: sortedOrders[sortedOrders?.length - 1]?.buyer_name,
    };
  }
}

module.exports = OrderPerProgram;
