/* eslint-disable jest/no-commented-out-tests */
const OrganisationService = require('../organisation');
const OrganisationDal = require('../../dal/organisation');

jest.mock('../../dal/organisation', () => ({
  getByIndex: jest.fn(),
  updateOrganisation: jest.fn(),
}));

describe('service/OrganisationService', () => {
  beforeEach(() => {
    OrganisationDal.getByIndex.mockReset();
    OrganisationDal.updateOrganisation.mockReset();
  });
  afterEach(() => {
    jest.resetAllMocks();
  });

  //   describe('saveOrganisationInfo', () => {
  //     it('should save organisation info and return success response', async () => {
  //       const req = {
  //         organisationId: 123,
  //         entityId: 456,
  //         countryId: 789,
  //         entityValueId: 1,
  //       };
  //       OrganisationDal.findById = jest.fn().mockResolvedValue(true);
  //       OrganisationEntityTypeDal.findById = jest.fn().mockResolvedValue(true);
  //       OrganisationDal.updateById = jest.fn().mockResolvedValue({
  //         id: 1,
  //         entityId: 456,
  //         entityValueId: 1,
  //         countryId: 789,
  //       });
  //       const result = await OrganisationService.saveOrganisationInfo(req);

  //       expect(OrganisationDal.findById).toHaveBeenCalledWith(123);
  //       expect(OrganisationEntityTypeDal.findById).toHaveBeenCalledWith(456);
  //       expect(OrganisationDal.updateById).toHaveBeenCalledWith(123, {
  //         entityId: 456,
  //         entityValueId: 1,
  //         countryId: 789,
  //       });
  //       expect(result).toEqual({
  //         organisationUpdated: true,
  //         organisationData: {
  //           id: 1,
  //           entityId: 456,
  //           entityValueId: 1,
  //           countryId: 789,
  //         },
  //       });
  //     });
  //   });

  //   describe('getOrganisationUser', () => {
  //     // Test case when UserDal.findAll returns data
  //     it('should return users for a given organisation', async () => {
  //       // Arrange
  //       const organisationId = 123;
  //       const expectedUsers = [
  //         { id: 1, name: 'User 1' },
  //         { id: 2, name: 'User 2' },
  //       ];
  //       UserDal.findAll.mockResolvedValueOnce(expectedUsers);

  //       // Act
  //       const result =
  //         await OrganisationService.getOrganisationUser(organisationId);

  //       // Assert
  //       expect(result).toEqual(expectedUsers);
  //       expect(UserDal.findAll).toHaveBeenCalledWith({
  //         where: { organisationId: organisationId },
  //       });
  //     });
  //   });

  describe('getByIndex', () => {
    it('should retrieve organisation with related data', async () => {
      const organisationId = '311900';
      const mockOrganisationData = [
        {
          id: '311900',
          channel_partner: {
            id: '999dc7b7-7e14-487b-a3a1-f6eb460ac69d',
            name: 'avpn',
            url: 'avpn',
            email: 'avpn.outcomex.com',
          },
          title: 'EDUCATE GIRLS',
          description:
            'Educate girls promotes and protects the right of girls to a quality education, through supporting partners in Geographies where the need is greatest, to mobilize communities, Enrol girls into school and improve learning outcomes . Our vision is that every girl is in school, learning and COMPLETES 12 years of education.',
          status: 'active',
          tax_id: '46-4493359',
          preferred_address: '7026 GROTON ST',
          website: 'https://educategirls.us/',
          diversity_policy_description_doc: null,
          footprint: 'Multinational',
          annual_revenue: 90000,
          account_approval_date: '2024-03-12T07:33:59.576Z',
          latest_status: 'active',
          latest_status_date: '2024-03-12T07:33:59.576Z',
          ig_id: '30528d1a-a3e2-11ee-addc-026e3b1b9054',
          preferred_location: {
            country: 'United States',
            regions: ['FOREST HILLS'],
          },
          location: {
            country: 'United States',
            region: 'New York',
            city: 'FOREST HILLS',
          },
          impact_area_info: [
            {
              sub_impacts_: [
                {
                  id: 3,
                  title: 'College and Career Readiness',
                  code: '01',
                },
              ],
              title: 'Education',
              id: 6,
              code: '06',
            },
          ],
          entityType: 'Corporation',
          _rid: 'ZMlNALEWaR4CAAAAAAAAAA==',
          _self:
            'dbs/ZMlNAA==/colls/ZMlNALEWaR4=/docs/ZMlNALEWaR4CAAAAAAAAAA==/',
          _etag: '"020007f0-0000-0200-0000-65f005c80000"',
          _attachments: 'attachments/',
          _ts: 1710228936,
        },
      ];
      jest
        .spyOn(OrganisationDal, 'getByIndex')
        .mockResolvedValueOnce(mockOrganisationData);
      // Call the function to be tested with the organisationId
      const result = await OrganisationService.getByIndex('id', organisationId);
      // Assert that the function returns the expected result
      expect(result).toEqual(mockOrganisationData[0]);
    });
  });

  describe('updateOrganisation', () => {
    it('should update organisation successfully', async () => {
      const organisationId = '123';
      const res = true;
      jest
        .spyOn(OrganisationDal, 'updateOrganisation')
        .mockResolvedValueOnce(res);
      const result = await OrganisationService.updateOrganisation(
        'id',
        organisationId
      );
      expect(result).toEqual(res);
    });
  });
});
