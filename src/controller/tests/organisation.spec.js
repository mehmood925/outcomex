/* eslint-disable jest/no-commented-out-tests */
const OrganisationController = require('../organisation');
const OrganisationService = require('../../service/organisation');

describe('controller/organisation', () => {
  //   describe('saveOrganisationInfo()', () => {
  //     const req = {
  //       body: {
  //         organisationId: 1,
  //         entityId: 1,
  //         countryId: 1,
  //         industryVertical: 'ABCD',
  //       },
  //     };
  //     it('should successfully save organisation information', async () => {
  //       const result = {
  //         code: 200,
  //         errors: null,
  //         message: 'Request sucessful',
  //         isSuccess: true,
  //       };
  //       const res = {
  //         status: jest.fn().mockReturnThis(),
  //         result,
  //       };
  //       const next = jest.fn();
  //       jest
  //         .spyOn(OrganisationService, 'saveOrganisationInfo')
  //         .mockResolvedValueOnce(true);

  //       await OrganisationController.saveOrganisationInfo(req, res, next);
  //       expect(res).toBeDefined();
  //       expect(res.result).toEqual(result);
  //     });
  //   });

  //   describe('updateImpactArea()', () => {
  //     const req = {
  //       body: {
  //         organisationId: 2,
  //         impactAreas: [
  //           {
  //             impactAreaId: 2,
  //             subImpactAreas: [
  //               {
  //                 subImpactAreaId: 1,
  //               },
  //               {
  //                 subImpactAreaId: 3,
  //               },
  //             ],
  //           },
  //           {
  //             impactAreaId: 8,
  //             subImpactAreas: [
  //               {
  //                 subImpactAreaId: 1,
  //               },
  //             ],
  //           },
  //         ],
  //       },
  //     };
  //     it('should successfully update the impact areas of organisation', async () => {
  //       const result = {
  //         code: 200,
  //         errors: null,
  //         message: 'Request sucessful',
  //         isSuccess: true,
  //       };
  //       const res = {
  //         status: jest.fn().mockReturnThis(),
  //         result,
  //       };
  //       const next = jest.fn();

  //       jest
  //         .spyOn(OrganisationService, 'updateImpactArea')
  //         .mockResolvedValueOnce(true);

  //       await OrganisationController.updateImpactArea(req, res, next);
  //       expect(res).toBeDefined();
  //       expect(res.result).toEqual(result);
  //     });
  //   });

  describe('getOrganisation()', () => {
    it('should success to return - getOrganisation', async () => {
      const req = { organisationId: '123' };
      const result = [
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
          latest_status: 'approved',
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
      const res = {
        status: jest.fn().mockReturnThis(),
        result: {
          code: 200,
          errors: null,
          message: 'Request sucessful',
          result: result[0],
          isSuccess: true,
        },
      };
      const next = jest.fn();
      jest
        .spyOn(OrganisationService, 'getByIndex')
        .mockResolvedValueOnce(result);
      await OrganisationController.getByIndex(req, res, next);
      expect(res).toBeDefined();
      expect(res.result.result).toEqual(result[0]);
    });
  });

  describe('updateOrganisation()', () => {
    it('should success update organisation', async () => {
      const req = {
        organisationId: '123',
        title: '',
        location: {
          country: '',
        },
        entityTypeData: {
          entity_type: '',
          entity_value: '',
        },
      };
      const result = {
        code: 200,
        errors: null,
        isSuccess: true,
        message: 'Request sucessful',
        result: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest
        .spyOn(OrganisationService, 'updateOrganisation')
        .mockResolvedValueOnce(true);
      await OrganisationController.updateOrganisation(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });

  //   describe('getOrganisationUser()', () => {
  //     it('should success to return - getOrganisationUser', async () => {
  //       const req = {};
  //       const res = {
  //         status: jest.fn().mockReturnThis(),
  //         result: null,
  //       };
  //       const next = jest.fn();
  //       const mockResp = ['post1', 'post2'];
  //       jest
  //         .spyOn(OrganisationService, 'getOrganisationUser')
  //         .mockResolvedValueOnce(mockResp);
  //       await OrganisationController.getOrganisationUser(req, res, next);
  //     });
  //   });
});
