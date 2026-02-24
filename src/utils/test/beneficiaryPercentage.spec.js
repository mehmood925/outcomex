/* eslint-disable jest/no-commented-out-tests */
// const {
//   calculateBeneficiaryDataPercentagePerProgram,
//   calculateBeneficiaryDataTotalPercentagePerBuyerOrganization,
//   filterBeneficiaryReport,
// } = require('../beneficiaryPercentage');

// describe('calculateBeneficiaryDataPercentagePerProgram', () => {
//   it('should calculate beneficiary data percentage per program correctly', () => {
//     const buyerPrograms = {
//       items: [
//         {
//           total_outcome: 15,
//           total_spending: 400,
//           beneficiary_age_percentage: [
//             { key: 'child', value: 20 },
//             { key: 'adult', value: 30 },
//             { key: 'senior', value: 50 },
//           ],
//           beneficiary_gender_percentage: [
//             { key: 'male', value: 40 },
//             { key: 'female', value: 60 },
//           ],
//           beneficiary_other_percentage: [
//             { key: 'low_income', value: 70 },
//             { key: 'high_income', value: 30 },
//           ],
//         },
//       ],
//     };

//     const totalSpendings = 0;
//     const totalOutcomes = 0;

//     const result = calculateBeneficiaryDataPercentagePerProgram(
//       buyerPrograms,
//       totalSpendings,
//       totalOutcomes
//     );

//     expect(result.agePercentageBySpending).toEqual({
//       child: 80,
//       adult: 120,
//       senior: 200,
//     });

//     expect(result.agePercentageByOutcomes).toEqual({
//       child: 3,
//       adult: 4.5,
//       senior: 7.5,
//     });
//   });
// });

// describe('calculateBeneficiaryDataTotalPercentagePerBuyerOrganization', () => {
//   it('should calculate total beneficiary data percentage per buyer organization correctly', () => {
//     const agePercentageBySpending = {
//       child: 80,
//       adult: 120,
//       senior: 200,
//     };
//     const agePercentageByOutcomes = {
//       child: 3,
//       adult: 4.5,
//       senior: 7.5,
//     };
//     const genderPercentageBySpending = {
//       male: 40,
//       female: 60,
//     };
//     const genderPercentageByOutcomes = {
//       male: 30,
//       female: 70,
//     };
//     const characteristicPercentageBySpending = {
//       low_income: 70,
//       high_income: 30,
//     };
//     const characteristicPercentageByOutcomes = {
//       low_income: 60,
//       high_income: 40,
//     };
//     const totalSpendings = 400;
//     const totalOutcomes = 15;

//     calculateBeneficiaryDataTotalPercentagePerBuyerOrganization(
//       agePercentageBySpending,
//       agePercentageByOutcomes,
//       genderPercentageBySpending,
//       genderPercentageByOutcomes,
//       characteristicPercentageBySpending,
//       characteristicPercentageByOutcomes,
//       totalSpendings,
//       totalOutcomes
//     );

//     expect(agePercentageBySpending).toEqual({
//       child: '20.00',
//       adult: '30.00',
//       senior: '50.00',
//     });

//     expect(agePercentageByOutcomes).toEqual({
//       child: 20,
//       adult: 30,
//       senior: 50,
//     });
//   });
// });

// describe('filterBeneficiaryReport', () => {
//   it('should filter beneficiary report data correctly based on categories', () => {
//     const param = {
//       agePercentageBySpending: {
//         child: 30,
//         adult: 50,
//         senior: 20,
//       },
//       agePercentageByOutcomes: {
//         child: 20,
//         adult: 40,
//         senior: 40,
//       },
//       genderPercentageBySpending: {
//         male: 40,
//         female: 60,
//       },
//       genderPercentageByOutcomes: {
//         male: 30,
//         female: 70,
//       },
//       characteristicPercentageBySpending: {
//         low_income: 70,
//         high_income: 30,
//       },
//       characteristicPercentageByOutcomes: {
//         low_income: 60,
//         high_income: 40,
//       },
//     };

//     const categories = {
//       ageCategory: 'child',
//       genderCategory: 'male',
//       additionalCategory: 'low_income',
//     };

//     const result = filterBeneficiaryReport(param, categories);

//     expect(result).toEqual({
//       agePercentageBySpending: {
//         child: 30,
//       },
//       agePercentageByOutcomes: {
//         child: 20,
//       },
//       genderPercentageBySpending: {
//         male: 40,
//       },
//       genderPercentageByOutcomes: {
//         male: 30,
//       },
//       characteristicPercentageBySpending: {
//         low_income: 70,
//       },
//       characteristicPercentageByOutcomes: {
//         low_income: 60,
//       },
//     });
//   });
// });
