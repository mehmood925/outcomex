/* eslint-disable jest/no-commented-out-tests */
// const {
//   processBuyerProgramsData,
// } = require('../geographicalDistributionHelper');

// describe('processBuyerProgramsData', () => {
//   it('should process buyer programs data and generate the report', () => {
//     const buyerPrograms = {
//       items: [
//         {
//           location: [{ country: 'Country A' }],
//           total_spending: 5000,
//           total_outcome: 30,
//           buyer: [
//             {
//               country: 'Country A',
//               purchases: [
//                 { no_of_units: 10, cost: 100 },
//                 { no_of_units: 20, cost: 200 },
//               ],
//             },
//           ],
//         },
//         {
//           location: [{ country: 'Country B' }],
//           total_spending: 8000,
//           total_outcome: 50,
//           buyer: [
//             {
//               country: 'Country B',
//               purchases: [
//                 { no_of_units: 15, cost: 150 },
//                 { no_of_units: 25, cost: 250 },
//               ],
//             },
//           ],
//         },
//       ],
//     };
//     const location = 'Country A';

//     const result = processBuyerProgramsData(buyerPrograms, location);

//     expect(result).toEqual({
//       countriesReport: {
//         countries: [
//           {
//             programsSupported: 1,
//             title: 'Country A',
//             totalSpending: 5000,
//             totalUnitsPurchased: 30,
//           },
//         ],
//         stats: {
//           overallMaxSpending: 8000,
//           overallMaxUnitsPurchased: 50,
//           overallMinSpending: 5000,
//           overallMinUnitsPurchased: 30,
//         },
//       },
//     });
//   });
// });
