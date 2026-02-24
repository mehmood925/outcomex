/* eslint-disable jest/no-commented-out-tests */
// const { filterProgramData } = require('../programHelper');

// describe('filterProgramData', () => {
//   it('should filter program data correctly when items array is present', () => {
//     const programs = {
//       items: [
//         {
//           id: 1,
//           title: 'Program 1',
//           producer_organisation: 'Org 1',
//           program_primary_outcome_name: 'Outcome 1',
//           program_dates: '2022-01-01',
//         },
//         {
//           id: 2,
//           title: 'Program 2',
//           producer_organisation: 'Org 2',
//           program_primary_outcome_name: 'Outcome 2',
//           program_dates: '2022-02-01',
//         },
//       ],
//     };

//     const expectedFilteredData = [
//       {
//         id: 1,
//         title: 'Program 1',
//         producer_organisation: 'Org 1',
//         program_primary_outcome_name: 'Outcome 1',
//         program_dates: '2022-01-01',
//       },
//       {
//         id: 2,
//         title: 'Program 2',
//         producer_organisation: 'Org 2',
//         program_primary_outcome_name: 'Outcome 2',
//         program_dates: '2022-02-01',
//       },
//     ];

//     const result = filterProgramData(programs);
//     expect(result).toEqual(expectedFilteredData);
//   });

//   it('should return an empty array when programs items array is empty', () => {
//     const programs = { items: [] };
//     const result = filterProgramData(programs);
//     expect(result).toEqual([]);
//   });

//   it('should return undefined when programs object is null or undefined', () => {
//     const resultNull = filterProgramData(null);
//     const resultUndefined = filterProgramData(undefined);
//     expect(resultNull).toBeUndefined();
//     expect(resultUndefined).toBeUndefined();
//   });
// });
