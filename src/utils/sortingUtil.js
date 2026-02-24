function sortBuyerOrgProgramsByPurchaseDateDescending(programs) {
  return programs.sort((a, b) => {
    const getMaxPurchaseDate = (program) => {
      let maxDate = 0;
      program?.buyer?.forEach((buyer) => {
        buyer.purchases.forEach((purchase) => {
          const purchaseDate = new Date(purchase.date).getTime();
          if (purchaseDate > maxDate) {
            maxDate = purchaseDate;
          }
        });
      });
      return maxDate;
    };

    const maxDateA = getMaxPurchaseDate(a);
    const maxDateB = getMaxPurchaseDate(b);

    return maxDateB - maxDateA;
  });
}

module.exports = {
  sortBuyerOrgProgramsByPurchaseDateDescending,
};
