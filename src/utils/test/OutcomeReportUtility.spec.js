/* eslint-disable jest/no-commented-out-tests */
// // const { outcomeReportUtility } = require('../outcomeReportUtility');

// describe('outcomeReportUtility', () => {
//   it('should correctly generate outcome reports based on spending and outcome purchased', () => {
//     const params = {
//       programs: [
//         {
//           totalSpending: 1000000000,
//           unitsPurchased: 5,
//           programPrimaryOutcomeName: 'Outcome1',
//         },
//         {
//           totalSpending: 500000000,
//           unitsPurchased: 10,
//           programPrimaryOutcomeName: 'Outcome2',
//         },
//         {
//           totalSpending: 2000000,
//           unitsPurchased: 8,
//           programPrimaryOutcomeName: 'Outcome1',
//         },
//       ],
//     };
//     const result = outcomeReportUtility(params);
//     expect(result).toEqual({
//       bySpend: { Outcome1: 1002000000, Outcome2: 500000000 },
//       byOutcomePurchased: { Outcome1: 13, Outcome2: 10 },
//     });
//   });

//   it('should handle empty input', () => {
//     const result = outcomeReportUtility({ programs: [] });
//     expect(result.bySpend).toEqual({});
//     expect(result.byOutcomePurchased).toEqual({});
//   });
// });
