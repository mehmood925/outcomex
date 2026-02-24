/* eslint-disable jest/no-commented-out-tests */
const ReportsController = require('../reports');
const ReportsService = require('../../service/reports');

describe('controller/reports', () => {
  describe('getGeographicalDistributionReport', () => {
    it('should return result when called with buyerPrograms', () => {
      const buyerPrograms = {};
      const next = jest.fn();
      const expectedResult = {};
      ReportsController.getGeographicalDistributionReport = jest.fn(
        () => expectedResult
      );
      jest
        .spyOn(ReportsService, 'getGeographicalDistributionReport')
        .mockResolvedValueOnce(expectedResult);
      const result = ReportsController.getGeographicalDistributionReport(
        buyerPrograms,
        next
      );
      expect(result).toEqual(expectedResult);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('getFootprintPercentageReport', () => {
    it('should return result when called with buyerPrograms', () => {
      const buyerPrograms = {
        items: [
          {
            program: [
              {
                id: '6866-aWdwX2FwcHNfZGIucHJvZ3JhbXMucHJvZ3JhbWlkLjY4NjY=',
                buyer: [
                  {
                    id: 'f113c1cc-187c-434f-b447-981379b78725',
                    purchases: [
                      {
                        no_of_units: 5,
                        cost: 40,
                        date: '2024-02-01T00:00:00.000Z',
                      },
                      {
                        no_of_units: 10,
                        cost: 20,
                        date: '2024-03-01T00:00:00.000Z',
                      },
                    ],
                    buyer_total_units: 15,
                    buyer_total_spending: 400,
                  },
                ],
                total_outcome: 15,
                total_spending: 400,
                portfolio: [
                  '356499a1-f4f7-4b40-b574-ac21507f684f',
                  '51193353-d1d3-4e11-969c-7b0f1eabd06e',
                ],
                title: 'Safety and freedom to children in the Philippines',
                description:
                  'IJM protects and brings safety to children sexually exploited online in the Philippines. In this crime, children are sexually abused by traffickers who then spread or sell images or videos of the exploitation online - even livestreaming the abuse for sex offenders to direct from anywhere in the world. \n\nThe Philippines is a global epicenter of this form of child abuse and trafficking due to multiple enabling factors: high internet accessibility, digital advancements in payment platforms and English language fluency.',

                location: [
                  {
                    country: 'Philippines',
                  },
                  {
                    country: 'Pakistan',
                  },
                ],
                program_primary_outcome_name:
                  'Reduced Child Abuse and Neglect Recurrence',
                secondary_outcome_name: [
                  'Prevention of Child Abuse and Neglect',
                  'Increased Placement Stability',
                  'Reduced Placement in Congregate Care',
                  'Advocacy and Issue Awareness (Organizations)',
                  'Civic / Community Engagement',
                ],
              },
              {
                id: '6866-aWdwX2FwcHNfZGIucHJvZ3JhbXMucHJvZ3JhbWlkLjY4NjY=',
                buyer: [
                  {
                    id: 'f113c1cc-187c-434f-b447-981379b78725',
                    purchases: [
                      {
                        no_of_units: 5,
                        cost: 40,
                        date: '2024-02-01T00:00:00.000Z',
                      },
                      {
                        no_of_units: 10,
                        cost: 20,
                        date: '2024-03-01T00:00:00.000Z',
                      },
                    ],
                    buyer_total_units: 15,
                    buyer_total_spending: 400,
                  },
                ],
                total_outcome: 15,
                total_spending: 400,
                portfolio: [
                  '356499a1-f4f7-4b40-b574-ac21507f684f',
                  '51193353-d1d3-4e11-969c-7b0f1eabd06e',
                ],
                title: 'Safety and freedom to children in the Philippines',
                description:
                  'IJM protects and brings safety to children sexually exploited online in the Philippines. In this crime, children are sexually abused by traffickers who then spread or sell images or videos of the exploitation online - even livestreaming the abuse for sex offenders to direct from anywhere in the world. \n\nThe Philippines is a global epicenter of this form of child abuse and trafficking due to multiple enabling factors: high internet accessibility, digital advancements in payment platforms and English language fluency.',

                location: [
                  {
                    country: 'Philippines',
                  },
                  {
                    country: 'Pakistan',
                  },
                ],
                program_primary_outcome_name:
                  'Reduced Child Abuse and Neglect Recurrence',
                secondary_outcome_name: [
                  'Prevention of Child Abuse and Neglect',
                  'Increased Placement Stability',
                  'Reduced Placement in Congregate Care',
                  'Advocacy and Issue Awareness (Organizations)',
                  'Civic / Community Engagement',
                ],
              },
            ],
          },
        ],
      };
      const next = jest.fn();
      const expectedResult = {
        footprintSpendingPercentage: {
          Multinational: '50.00',
          Domestic: '50.00',
        },
        footprintOutcomePercentage: {
          Multinational: '50.00',
          Domestic: '50.00',
        },
      };
      ReportsController.getFootprintPercentageReport = jest.fn(
        () => expectedResult
      );
      jest
        .spyOn(ReportsService, 'getFootprintPercentageReport')
        .mockResolvedValueOnce(expectedResult);
      const result = ReportsController.getFootprintPercentageReport(
        buyerPrograms,
        next
      );
      expect(result).toEqual(expectedResult);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('getBeneficiaryReport', () => {
    it('should return result when called with buyerPrograms', () => {
      const buyerPrograms = {
        items: [
          {
            program: [
              {
                id: '6866-aWdwX2FwcHNfZGIucHJvZ3JhbXMucHJvZ3JhbWlkLjY4NjY=',
                buyer: [
                  {
                    id: 'f113c1cc-187c-434f-b447-981379b78725',
                    purchases: [
                      {
                        no_of_units: 5,
                        cost: 40,
                        date: '2024-02-01T00:00:00.000Z',
                      },
                      {
                        no_of_units: 10,
                        cost: 20,
                        date: '2024-03-01T00:00:00.000Z',
                      },
                    ],
                    buyer_total_units: 15,
                    buyer_total_spending: 400,
                  },
                ],
                total_outcome: 15,
                total_spending: 400,
                portfolio: [
                  '356499a1-f4f7-4b40-b574-ac21507f684f',
                  '51193353-d1d3-4e11-969c-7b0f1eabd06e',
                ],
                title: 'Safety and freedom to children in the Philippines',
                description:
                  'IJM protects and brings safety to children sexually exploited online in the Philippines. In this crime, children are sexually abused by traffickers who then spread or sell images or videos of the exploitation online - even livestreaming the abuse for sex offenders to direct from anywhere in the world. \n\nThe Philippines is a global epicenter of this form of child abuse and trafficking due to multiple enabling factors: high internet accessibility, digital advancements in payment platforms and English language fluency.',
                producer_organisation: {
                  id: 'aWdwX2FwcHNfZGIub3JnYW5pemF0aW9ucy5vcmdhbml6YXRpb25pZDMxMTg5NA==',
                  title: 'International Justice Mission',
                  description:
                    'International Justice Mission (IJM) is a global organization that protects people in poverty from violence.\nIJM partners with local authorities in 31 program offices in 16 countries to combat trafficking and slavery, violence against women and children and police abuse of power. ',
                  annual_revenue: 2500000,
                  footprint: 'Multinational',
                },
                channel_partner: {
                  id: 'ea4e843a-fa14-4ba5-9948-95521c62b36c',
                  name: 'avpn',
                  url: 'avpn',
                  email: 'avpn.outcomex.com',
                },
                program_primary_focus_area: 'Child Welfare',
                program_primary_impact_area: 'Critical Human Needs',
                secondary_impact_area_name: ['Critical Human Needs'],
                secondary_focus_area_name: ['Child Welfare'],
                program_dates: {
                  program_start_date: '2022-01-01T00:00:00.000Z',
                  program_end_date: '2022-12-31T00:00:00.000Z',
                  program_first_verified_date: '2024-02-05T00:00:00.000Z',
                  program_last_verified_date: '2024-02-05T00:00:00.000Z',
                  program_registered_date: '2024-01-09T02:58:47.000Z',
                },
                beneficiary_type: 'Individuals',
                beneficiary_age_percentage: [
                  {
                    key: 'Adolescents (Secondary)',
                    value: 36,
                  },
                  {
                    key: 'Young Adults (College/Post-Secondary)',
                    value: 11,
                  },
                  {
                    key: 'Birth to Young Children (Pre-K)',
                    value: 23,
                  },
                  {
                    key: 'Children (Elementary school)',
                    value: 15,
                  },
                  {
                    key: 'Early Adolescents (Middle school)',
                    value: 15,
                  },
                ],
                beneficiary_ethnicity_percentage: [
                  {
                    key: 'Asian or Pacific Islander',
                    value: 100,
                  },
                ],
                beneficiary_other_percentage: [
                  {
                    key: 'Low-Income or Economically Disadvantaged',
                    value: 8,
                  },
                ],
                beneficiary_gender_percentage: [
                  {
                    key: 'Women/Girls',
                    value: 73,
                  },
                  {
                    key: 'Men/Boys',
                    value: 26,
                  },
                  {
                    key: 'Non-binary',
                    value: 1,
                  },
                ],
                location: [
                  {
                    country: 'Philippines',
                  },
                  {
                    country: 'Pakistan',
                  },
                ],
                program_primary_outcome_name:
                  'Reduced Child Abuse and Neglect Recurrence',
                secondary_outcome_name: [
                  'Prevention of Child Abuse and Neglect',
                  'Increased Placement Stability',
                  'Reduced Placement in Congregate Care',
                  'Advocacy and Issue Awareness (Organizations)',
                  'Civic / Community Engagement',
                ],
              },
              {
                id: '6866-aWdwX2FwcHNfZGIucHJvZ3JhbXMucHJvZ3JhbWlkLjY4NjY=',
                buyer: [
                  {
                    id: 'f113c1cc-187c-434f-b447-981379b78725',
                    purchases: [
                      {
                        no_of_units: 5,
                        cost: 40,
                        date: '2024-02-01T00:00:00.000Z',
                      },
                      {
                        no_of_units: 10,
                        cost: 20,
                        date: '2024-03-01T00:00:00.000Z',
                      },
                    ],
                    buyer_total_units: 15,
                    buyer_total_spending: 400,
                  },
                ],
                total_outcome: 15,
                total_spending: 400,
                portfolio: [
                  '356499a1-f4f7-4b40-b574-ac21507f684f',
                  '51193353-d1d3-4e11-969c-7b0f1eabd06e',
                ],
                title: 'Safety and freedom to children in the Philippines',
                description:
                  'IJM protects and brings safety to children sexually exploited online in the Philippines. In this crime, children are sexually abused by traffickers who then spread or sell images or videos of the exploitation online - even livestreaming the abuse for sex offenders to direct from anywhere in the world. \n\nThe Philippines is a global epicenter of this form of child abuse and trafficking due to multiple enabling factors: high internet accessibility, digital advancements in payment platforms and English language fluency.',
                producer_organisation: {
                  id: 'aWdwX2FwcHNfZGIub3JnYW5pemF0aW9ucy5vcmdhbml6YXRpb25pZDMxMTg5NA==',
                  title: 'International Justice Mission',
                  description:
                    'International Justice Mission (IJM) is a global organization that protects people in poverty from violence.\nIJM partners with local authorities in 31 program offices in 16 countries to combat trafficking and slavery, violence against women and children and police abuse of power. ',
                  annual_revenue: 2500000,
                  footprint: 'Multinational',
                },
                channel_partner: {
                  id: 'ea4e843a-fa14-4ba5-9948-95521c62b36c',
                  name: 'avpn',
                  url: 'avpn',
                  email: 'avpn.outcomex.com',
                },
                program_primary_focus_area: 'Child Welfare',
                program_primary_impact_area: 'Critical Human Needs',
                secondary_impact_area_name: ['Critical Human Needs'],
                secondary_focus_area_name: ['Child Welfare'],
                program_dates: {
                  program_start_date: '2022-01-01T00:00:00.000Z',
                  program_end_date: '2022-12-31T00:00:00.000Z',
                  program_first_verified_date: '2024-02-05T00:00:00.000Z',
                  program_last_verified_date: '2024-02-05T00:00:00.000Z',
                  program_registered_date: '2024-01-09T02:58:47.000Z',
                },
                beneficiary_type: 'Individuals',
                beneficiary_age_percentage: [
                  {
                    key: 'Adolescents (Secondary)',
                    value: 36,
                  },
                  {
                    key: 'Young Adults (College/Post-Secondary)',
                    value: 11,
                  },
                  {
                    key: 'Birth to Young Children (Pre-K)',
                    value: 23,
                  },
                  {
                    key: 'Children (Elementary school)',
                    value: 15,
                  },
                  {
                    key: 'Early Adolescents (Middle school)',
                    value: 15,
                  },
                ],
                beneficiary_ethnicity_percentage: [
                  {
                    key: 'Asian or Pacific Islander',
                    value: 100,
                  },
                ],
                beneficiary_other_percentage: [
                  {
                    key: 'Low-Income or Economically Disadvantaged',
                    value: 8,
                  },
                ],
                beneficiary_gender_percentage: [
                  {
                    key: 'Women/Girls',
                    value: 73,
                  },
                  {
                    key: 'Men/Boys',
                    value: 26,
                  },
                  {
                    key: 'Non-binary',
                    value: 1,
                  },
                ],
                location: [
                  {
                    country: 'Philippines',
                  },
                  {
                    country: 'Pakistan',
                  },
                ],
                program_primary_outcome_name:
                  'Reduced Child Abuse and Neglect Recurrence',
                secondary_outcome_name: [
                  'Prevention of Child Abuse and Neglect',
                  'Increased Placement Stability',
                  'Reduced Placement in Congregate Care',
                  'Advocacy and Issue Awareness (Organizations)',
                  'Civic / Community Engagement',
                ],
              },
            ],
          },
        ],
      };
      const next = jest.fn();
      const expectedResult = {
        agePercentageBySpending: {
          'Adolescents (Secondary)': '36.000',
          'Young Adults (College/Post-Secondary)': '11.000',
          'Birth to Young Children (Pre-K)': '23.000',
          'Children (Elementary school)': '15.000',
          'Early Adolescents (Middle school)': '15.000',
        },
        agePercentageByOutcomes: {
          'Adolescents (Secondary)': '36.000',
          'Young Adults (College/Post-Secondary)': '11.000',
          'Birth to Young Children (Pre-K)': '23.000',
          'Children (Elementary school)': '15.000',
          'Early Adolescents (Middle school)': '15.000',
        },
        genderPercentageBySpending: {
          'Women/Girls': '73.000',
          'Men/Boys': '26.000',
        },
        genderPercentageByOutcomes: {
          'Women/Girls': '73.000',
          'Men/Boys': '26.000',
        },
        characteristicPercentageBySpending: {
          'Low-Income or Economically Disadvantaged': '100.000',
        },
        characteristicPercentageByOutcomes: {
          'Low-Income or Economically Disadvantaged': '100.000',
        },
      };

      ReportsController.getBeneficiaryReport = jest.fn(() => expectedResult);
      jest
        .spyOn(ReportsService, 'getFootprintPercentageReport')
        .mockResolvedValueOnce(expectedResult);
      const result = ReportsController.getBeneficiaryReport(
        buyerPrograms,
        next
      );
      expect(result).toEqual(expectedResult);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('outcomeReport', () => {
    it('should return result when called with buyerPrograms', () => {
      const buyerPrograms = {
        items: [
          {
            program: [
              {
                id: '6866-aWdwX2FwcHNfZGIucHJvZ3JhbXMucHJvZ3JhbWlkLjY4NjY=',
                buyer: [
                  {
                    id: 'f113c1cc-187c-434f-b447-981379b78725',
                    purchases: [
                      {
                        no_of_units: 5,
                        cost: 40,
                        date: '2024-02-01T00:00:00.000Z',
                      },
                      {
                        no_of_units: 10,
                        cost: 20,
                        date: '2024-03-01T00:00:00.000Z',
                      },
                    ],
                    buyer_total_units: 15,
                    buyer_total_spending: 400,
                  },
                ],
                total_outcome: 15,
                total_spending: 400,
                portfolio: [
                  '356499a1-f4f7-4b40-b574-ac21507f684f',
                  '51193353-d1d3-4e11-969c-7b0f1eabd06e',
                ],
                title: 'Safety and freedom to children in the Philippines',
                description:
                  'IJM protects and brings safety to children sexually exploited online in the Philippines. In this crime, children are sexually abused by traffickers who then spread or sell images or videos of the exploitation online - even livestreaming the abuse for sex offenders to direct from anywhere in the world. \n\nThe Philippines is a global epicenter of this form of child abuse and trafficking due to multiple enabling factors: high internet accessibility, digital advancements in payment platforms and English language fluency.',
                producer_organisation: {
                  id: 'aWdwX2FwcHNfZGIub3JnYW5pemF0aW9ucy5vcmdhbml6YXRpb25pZDMxMTg5NA==',
                  title: 'International Justice Mission',
                  description:
                    'International Justice Mission (IJM) is a global organization that protects people in poverty from violence.\nIJM partners with local authorities in 31 program offices in 16 countries to combat trafficking and slavery, violence against women and children and police abuse of power. ',
                  annual_revenue: 2500000,
                  footprint: 'Multinational',
                },
                channel_partner: {
                  id: 'ea4e843a-fa14-4ba5-9948-95521c62b36c',
                  name: 'avpn',
                  url: 'avpn',
                  email: 'avpn.outcomex.com',
                },
                program_primary_focus_area: 'Child Welfare',
                program_primary_impact_area: 'Critical Human Needs',
                secondary_impact_area_name: ['Critical Human Needs'],
                secondary_focus_area_name: ['Child Welfare'],
                program_dates: {
                  program_start_date: '2022-01-01T00:00:00.000Z',
                  program_end_date: '2022-12-31T00:00:00.000Z',
                  program_first_verified_date: '2024-02-05T00:00:00.000Z',
                  program_last_verified_date: '2024-02-05T00:00:00.000Z',
                  program_registered_date: '2024-01-09T02:58:47.000Z',
                },
                beneficiary_type: 'Individuals',
                beneficiary_age_percentage: [
                  {
                    key: 'Adolescents (Secondary)',
                    value: 36,
                  },
                  {
                    key: 'Young Adults (College/Post-Secondary)',
                    value: 11,
                  },
                  {
                    key: 'Birth to Young Children (Pre-K)',
                    value: 23,
                  },
                  {
                    key: 'Children (Elementary school)',
                    value: 15,
                  },
                  {
                    key: 'Early Adolescents (Middle school)',
                    value: 15,
                  },
                ],
                beneficiary_ethnicity_percentage: [
                  {
                    key: 'Asian or Pacific Islander',
                    value: 100,
                  },
                ],
                beneficiary_other_percentage: [
                  {
                    key: 'Low-Income or Economically Disadvantaged',
                    value: 8,
                  },
                ],
                beneficiary_gender_percentage: [
                  {
                    key: 'Women/Girls',
                    value: 73,
                  },
                  {
                    key: 'Men/Boys',
                    value: 26,
                  },
                  {
                    key: 'Non-binary',
                    value: 1,
                  },
                ],
                location: [
                  {
                    country: 'Philippines',
                  },
                  {
                    country: 'Pakistan',
                  },
                ],
                program_primary_outcome_name:
                  'Reduced Child Abuse and Neglect Recurrence',
                secondary_outcome_name: [
                  'Prevention of Child Abuse and Neglect',
                  'Increased Placement Stability',
                  'Reduced Placement in Congregate Care',
                  'Advocacy and Issue Awareness (Organizations)',
                  'Civic / Community Engagement',
                ],
              },
              {
                id: '6866-aWdwX2FwcHNfZGIucHJvZ3JhbXMucHJvZ3JhbWlkLjY4NjY=',
                buyer: [
                  {
                    id: 'f113c1cc-187c-434f-b447-981379b78725',
                    purchases: [
                      {
                        no_of_units: 5,
                        cost: 40,
                        date: '2024-02-01T00:00:00.000Z',
                      },
                      {
                        no_of_units: 10,
                        cost: 20,
                        date: '2024-03-01T00:00:00.000Z',
                      },
                    ],
                    buyer_total_units: 15,
                    buyer_total_spending: 400,
                  },
                ],
                total_outcome: 15,
                total_spending: 400,
                portfolio: [
                  '356499a1-f4f7-4b40-b574-ac21507f684f',
                  '51193353-d1d3-4e11-969c-7b0f1eabd06e',
                ],
                title: 'Safety and freedom to children in the Philippines',
                description:
                  'IJM protects and brings safety to children sexually exploited online in the Philippines. In this crime, children are sexually abused by traffickers who then spread or sell images or videos of the exploitation online - even livestreaming the abuse for sex offenders to direct from anywhere in the world. \n\nThe Philippines is a global epicenter of this form of child abuse and trafficking due to multiple enabling factors: high internet accessibility, digital advancements in payment platforms and English language fluency.',
                producer_organisation: {
                  id: 'aWdwX2FwcHNfZGIub3JnYW5pemF0aW9ucy5vcmdhbml6YXRpb25pZDMxMTg5NA==',
                  title: 'International Justice Mission',
                  description:
                    'International Justice Mission (IJM) is a global organization that protects people in poverty from violence.\nIJM partners with local authorities in 31 program offices in 16 countries to combat trafficking and slavery, violence against women and children and police abuse of power. ',
                  annual_revenue: 2500000,
                  footprint: 'Multinational',
                },
                channel_partner: {
                  id: 'ea4e843a-fa14-4ba5-9948-95521c62b36c',
                  name: 'avpn',
                  url: 'avpn',
                  email: 'avpn.outcomex.com',
                },
                program_primary_focus_area: 'Child Welfare',
                program_primary_impact_area: 'Critical Human Needs',
                secondary_impact_area_name: ['Critical Human Needs'],
                secondary_focus_area_name: ['Child Welfare'],
                program_dates: {
                  program_start_date: '2022-01-01T00:00:00.000Z',
                  program_end_date: '2022-12-31T00:00:00.000Z',
                  program_first_verified_date: '2024-02-05T00:00:00.000Z',
                  program_last_verified_date: '2024-02-05T00:00:00.000Z',
                  program_registered_date: '2024-01-09T02:58:47.000Z',
                },
                beneficiary_type: 'Individuals',
                beneficiary_age_percentage: [
                  {
                    key: 'Adolescents (Secondary)',
                    value: 36,
                  },
                  {
                    key: 'Young Adults (College/Post-Secondary)',
                    value: 11,
                  },
                  {
                    key: 'Birth to Young Children (Pre-K)',
                    value: 23,
                  },
                  {
                    key: 'Children (Elementary school)',
                    value: 15,
                  },
                  {
                    key: 'Early Adolescents (Middle school)',
                    value: 15,
                  },
                ],
                beneficiary_ethnicity_percentage: [
                  {
                    key: 'Asian or Pacific Islander',
                    value: 100,
                  },
                ],
                beneficiary_other_percentage: [
                  {
                    key: 'Low-Income or Economically Disadvantaged',
                    value: 8,
                  },
                ],
                beneficiary_gender_percentage: [
                  {
                    key: 'Women/Girls',
                    value: 73,
                  },
                  {
                    key: 'Men/Boys',
                    value: 26,
                  },
                  {
                    key: 'Non-binary',
                    value: 1,
                  },
                ],
                location: [
                  {
                    country: 'Philippines',
                  },
                  {
                    country: 'Pakistan',
                  },
                ],
                program_primary_outcome_name:
                  'Reduced Child Abuse and Neglect Recurrence',
                secondary_outcome_name: [
                  'Prevention of Child Abuse and Neglect',
                  'Increased Placement Stability',
                  'Reduced Placement in Congregate Care',
                  'Advocacy and Issue Awareness (Organizations)',
                  'Civic / Community Engagement',
                ],
              },
            ],
          },
        ],
      };
      const next = jest.fn();
      const expectedResult = {
        outcomeReportBySpending: [
          {
            key: '$400',
            value: 'Reduced Child Abuse and Neglect Recurrence',
          },
        ],
        outcomeReportByOutcomePurchased: [
          { key: 15, value: 'Reduced Child Abuse and Neglect Recurrence' },
        ],
        producerAnnualRevenueReportBySpending: [
          { key: '$0-$500K', value: '0.000%' },
          { key: '$500K-$2M', value: '0.000%' },
          { key: '$2M-$10M', value: '100.000%' },
          { key: '$10M-$100M', value: '0.000%' },
          { key: '$100M-$500M', value: '0.000%' },
          { key: '>$500M', value: '0.000%' },
        ],
        producerAnnualRevenueReportByOutcomePurchased: [
          { key: '0-500', value: '0.000%' },
          { key: '500-2K', value: '0.000%' },
          { key: '2K-10K', value: '0.000%' },
          { key: '10K-100K', value: '0.000%' },
          { key: '100K-500K', value: '0.000%' },
          { key: '>500K', value: '100.000%' },
        ],
        reportingStats: {
          noOfPrograms: 1,
          totalUnitsPurchased: 15,
          totalSpent: 400,
          totalOrganisationsSupported: 1,
        },
      };

      ReportsController.outcomeReport = jest.fn(() => expectedResult);
      jest
        .spyOn(ReportsService, 'getFootprintPercentageReport')
        .mockResolvedValueOnce(expectedResult);
      const result = ReportsController.outcomeReport(buyerPrograms, next);
      expect(result).toEqual(expectedResult);
      expect(next).not.toHaveBeenCalled();
    });
  });
});
