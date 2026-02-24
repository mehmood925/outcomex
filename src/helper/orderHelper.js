function calculateStats(newBuyerOrgProgram) {
  newBuyerOrgProgram?.forEach((program) => {
    program.total_outcome = 0;
    program.total_spending = 0;
    // Iterate over each buyer in the program
    program.buyer.forEach((buyer) => {
      buyer.buyer_total_units = 0;
      buyer.buyer_total_spending = 0;

      // Iterate over each purchase in the buyer
      buyer.purchases.forEach((purchase) => {
        buyer.buyer_total_units += purchase.no_of_units;
        buyer.buyer_total_spending +=
          parseFloat(purchase.total_cost) * parseFloat(purchase.no_of_units);
      });

      program.total_outcome += buyer.buyer_total_units;
      program.total_spending += buyer.buyer_total_spending;
    });
  });

  return newBuyerOrgProgram;
}

module.exports = {
  calculateStats,
};
