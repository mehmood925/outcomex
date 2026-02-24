/* eslint-disable jest/no-commented-out-tests */
// const {
//   calculateFootprintPercentage,
// } = require('../footprintPercentageHelper');

// describe('calculateFootprintPercentage', () => {
//   it('should calculate footprint percentages correctly', () => {
//     const buyerPrograms = {
//       items: [
//         {
//           producer_organisation: {
//             footprint: 'Footprint A',
//           },
//           total_spending: 5000,
//           total_outcome: 30,
//         },
//         {
//           producer_organisation: {
//             footprint: 'Footprint B',
//           },
//           total_spending: 8000,
//           total_outcome: 50,
//         },
//         {
//           producer_organisation: {
//             footprint: 'Footprint A',
//           },
//           total_spending: 3000,
//           total_outcome: 20,
//         },
//       ],
//     };

//     const result = calculateFootprintPercentage(buyerPrograms);
//     expect(result).toEqual({
//       footprintSpendingPercentage: {
//         'Footprint A': '50.00',
//         'Footprint B': '50.00',
//       },
//       footprintOutcomePercentage: {
//         'Footprint A': '50.00',
//         'Footprint B': '50.00',
//       },
//     });
//   });
// });
