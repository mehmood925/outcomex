/* eslint-disable jest/no-commented-out-tests */
// const {
//   producerAnnualRevenueReportUtility,
// } = require('../producerAnnualRevenueReportUtility');

// describe('producerAnnualRevenueReportUtility', () => {
//   const programs = [
//     { annualRevenue: 100000, totalSpending: 50000, unitsPurchased: 1000 },
//     { annualRevenue: 2000000, totalSpending: 200000, unitsPurchased: 5000 },
//     { annualRevenue: 10000000, totalSpending: 1000000, unitsPurchased: 20000 },
//   ];

//   it('should calculate annual revenue report by spending correctly', () => {
//     const expectedResult = {
//       bySpend: {
//         '$0-$500K': '4.00',
//         '$10M-$100M': '80.00',
//         '$2M-$10M': '16.00',
//       },
//       byOutcomePurchased: {
//         '100K-500K': '3.85',
//         '>500K': '96.15',
//       },
//     };

//     const result = producerAnnualRevenueReportUtility({ programs });
//     expect(result).toEqual(expectedResult);
//   });
// });
