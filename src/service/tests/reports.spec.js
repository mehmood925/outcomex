/* eslint-disable jest/no-commented-out-tests */
const ReportsService = require('../reports');
// const FootprintUtils = require('../../utils/footprintPercentageHelper');
// const {
//   processBuyerProgramsData,
// } = require('../../utils/geographicalDistributionHelper');

// jest.mock('../../utils/geographicalDistributionHelper', () => ({
//   processBuyerProgramsData: jest.fn(),
// }));
describe('service/ReportsService', () => {
  // describe('getGeographicalDistributionReport', () => {
  //   it('should return processed data from processBuyerProgramsData', () => {
  //     const buyerPrograms = true;
  //     const location = true;
  //     processBuyerProgramsData.mockReturnValueOnce(true);

  //     const result = ReportsService.getGeographicalDistributionReport(
  //       buyerPrograms,
  //       location
  //     );
  //     expect(result).toEqual(true);
  //   });
  // });
  describe('getFootprintPercentageReport', () => {
    it('should return result when called with buyerPrograms', () => {
      const buyerPrograms = {
        items: [
          {
            program: [
              {
                id: '6866-aWdwX2FwcHNfZGIucHJvZ3JhbXMucHJvZ3JhbWlkLjY4NjY=',

                total_outcome: 15,
                total_spending: 400,
                producer_organisation: {
                  id: 'aWdwX2FwcHNfZGIub3JnYW5pemF0aW9ucy5vcmdhbml6YXRpb25pZDMxMTg5NA==',
                  title: 'International Justice Mission',
                  description:
                    'International Justice Mission (IJM) is a global organization that protects people in poverty from violence.\nIJM partners with local authorities in 31 program offices in 16 countries to combat trafficking and slavery, violence against women and children and police abuse of power. ',
                  annual_revenue: 2500000,
                  footprint: 'Multinational',
                },
              },
            ],
          },
        ],
      };
      const expectedResult = {
        footprintOutcomePercentage: {},
        footprintSpendingPercentage: {},
      };
      // jest
      //   .spyOn(FootprintUtils, 'calculateFootprintPercentage')
      //   .mockResolvedValueOnce(expectedResult);
      const result = ReportsService.getFootprintPercentageReport(buyerPrograms);
      expect(result).toEqual(expectedResult);
    });
  });
});
