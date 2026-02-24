/* eslint-disable jest/no-commented-out-tests */
const OrderService = require('../../service/order');
const OrderController = require('../order');

jest.mock('../../service/order');

describe('OrderController', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('listOrderHistory function', () => {
    it('should return order history successfully', async () => {
      const req = {
        headers: {
          loggedUser: {
            organisation: {
              id: 'orgId123',
            },
          },
        },
        body: {
          pageSize: 1,
          continuationToken: 'token123',
        },
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      const next = jest.fn();
      const orderHistory = [{}];
      OrderService.listOrderHistory.mockResolvedValue(orderHistory);

      await OrderController.listOrderHistory(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        code: 200,
        errors: null,
        isSuccess: true,
        message: 'Request sucessful',
        result: orderHistory,
      });
      expect(next).not.toHaveBeenCalled();
    });
  });
});

/* 

describe('OrderController', () => {
  describe('placeOrder', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should call OrderService.placeOrder and BuyerProgramController.addBuyerProgram', async () => {
      const req = {
        buyer: {
          id: 1,
          name: 'numaira',
          email: 'numaira@gmail.com',
        },
        organisation: {
          id: 311903,
          title: 'Ideas Academy Sdn Bhd',
          description:
            'Located in Kuala Lumpur (KL), Malaysia, since 2012, we’ve been providing high quality holistic secondary education to the underprivileged based on the Cambridge curriculum, so that they too get a fair chance in life to make a difference. Our Vision: “To Unlock Human Potential When It Matters Most',
        },
        updated_by: {
          id: 1,
          name: null,
          email: null,
        },
        program: [
          {
            id: 1,
            units_purchased: 5,
            cpo: 10,
            title: 'Quality Education for Refugees',
            description:
              "At Ideas Academy, we champion Education for All. The formative pre-adolescent years are pivotal for personal development, especially for those from underprivileged backgrounds. A nurturing learning environment is essential to instill purpose and shape life choices. Since 2012 in Kuala Lumpur, Malaysia, we've offered high-quality holistic secondary education, following the Cambridge curriculum. Our mission is to provide underprivileged a fair chance to make a meaningful impact. Our Vision: To Unlock Human Potential When It Matters Most.",
            purchase_date: '2024-01-28T00:00:00.000Z',
            organisation: {
              id: 311903,
              title: 'Ideas Academy Sdn Bhd',
              description:
                'Located in Kuala Lumpur (KL), Malaysia, since 2012, we’ve been providing high quality holistic secondary education to the underprivileged based on the Cambridge curriculum, so that they too get a fair chance in life to make a difference. Our Vision: “To Unlock Human Potential When It Matters Most',
            },
            channel_partner: {
              id: 5001,
              name: 'avpn',
              url: 'http://avpn.outcomex.com/',
            },
            producer: {
              id: 1,
              name: 'Jan Willem Smulders',
            },
            program_primary_focus_area: 'K-12 Student Achievement',
            program_primary_impact_area: 'Education',
            secondary_impact_area_name: [
              'Education',
              'Education',
              'Education',
              'Education',
            ],
            secondary_focus_area_name: [
              'K-12 Student Achievement',
              'K-12 Student Achievement',
              'K-12 Student Achievement',
              'K-12 Student Achievement',
            ],
            beneficiary_type: 'Individuals',
            beneficiary_age_percentage: [
              {
                Adults: 0,
              },
              {
                Elderly: 0,
              },
              {
                'Adolescents (Secondary)': 53,
              },
              {
                'Young Adults (College/Post-Secondary)': 9,
              },
              {
                'Birth to Young Children (Pre-K)': 0,
              },
              {
                'Children (Elementary school)': 0,
              },
              {
                'Early Adolescents (Middle school)': 38,
              },
            ],
            beneficiary_ethnicity_percentage: [
              {
                'Asian or Pacific Islander': 74,
              },
              {
                Indigenous: 13,
              },
              {
                'Other Race/Ethnicity': 0,
              },
              {
                Black: 13,
              },
              {
                'Hispanic/Latinx': 0,
              },
            ],
            beneficiary_other_percentage: [],
            beneficiary_gender_percentage: [
              {
                ' Women/Girls': 54,
              },
              {
                'Men/Boys': 46,
              },
            ],
            preferred_location: [
              {
                country: 'Malaysia',
              },
            ],
            program_primary_outcome_name: 'Current Financial Stability',
            secondary_outcome_name: [
              'Improved Attendance and Persistence in School',
              'Improved Attendance and Persistence in School',
              'Improved Academic Attitudes, Beliefs, and Motivations',
              'Improved Academic Skills',
            ],
          },
        ],
      };
      const res = {};
      const next = jest.fn();

      OrderService.placeOrder.mockResolvedValueOnce();
      BuyerOrganisationProgram.addBuyerProgram.mockResolvedValueOnce();

      responseHandler.mockReturnValueOnce();

      await OrderController.placeOrder(req, res, next);
      expect(OrderService.placeOrder).toHaveBeenCalledWith(expect.any(Object));
      expect(BuyerOrganisationProgram.addBuyerProgram).toHaveBeenCalledWith(
        expect.any(Object)
      );
      expect(responseHandler).toHaveBeenCalledWith(expect.any(Object));
    });

    it('should call next with error if OrderService.placeOrder throws an error', async () => {
      const req = {
        buyer: {
          id: 1,
          name: 'num',
          email: 'numaira@gmail.com',
        },
        organisation: {
          id: 311903,
          title: 'Ideas Academy Sdn Bhd',
          description:
            'Located in Kuala Lumpur (KL), Malaysia, since 2012, we’ve been providing high quality holistic secondary education to the underprivileged based on the Cambridge curriculum, so that they too get a fair chance in life to make a difference. Our Vision: “To Unlock Human Potential When It Matters Most',
        },
        updated_by: {
          id: 1,
          name: null,
          email: null,
        },
        program: [
          {
            id: 1,
            units_purchased: 5,
            cpo: 10,
            title: 'Quality Education for Refugees',
            description:
              "At Ideas Academy, we champion Education for All. The formative pre-adolescent years are pivotal for personal development, especially for those from underprivileged backgrounds. A nurturing learning environment is essential to instill purpose and shape life choices. Since 2012 in Kuala Lumpur, Malaysia, we've offered high-quality holistic secondary education, following the Cambridge curriculum. Our mission is to provide underprivileged a fair chance to make a meaningful impact. Our Vision: To Unlock Human Potential When It Matters Most.",
            purchase_date: '2024-01-28T00:00:00.000Z',
            organisation: {
              id: 311903,
              title: 'Ideas Academy Sdn Bhd',
              description:
                'Located in Kuala Lumpur (KL), Malaysia, since 2012, we’ve been providing high quality holistic secondary education to the underprivileged based on the Cambridge curriculum, so that they too get a fair chance in life to make a difference. Our Vision: “To Unlock Human Potential When It Matters Most',
            },
            channel_partner: {
              id: 5001,
              name: 'avpn',
              url: 'http://avpn.outcomex.com/',
            },
            producer: {
              id: 1,
              name: 'Jan Willem Smulders',
            },
            program_primary_focus_area: 'K-12 Student Achievement',
            program_primary_impact_area: 'Education',
            secondary_impact_area_name: [
              'Education',
              'Education',
              'Education',
              'Education',
            ],
            secondary_focus_area_name: [
              'K-12 Student Achievement',
              'K-12 Student Achievement',
              'K-12 Student Achievement',
              'K-12 Student Achievement',
            ],
            beneficiary_type: 'Individuals',
            beneficiary_age_percentage: [
              {
                Adults: 0,
              },
              {
                Elderly: 0,
              },
              {
                'Adolescents (Secondary)': 53,
              },
              {
                'Young Adults (College/Post-Secondary)': 9,
              },
              {
                'Birth to Young Children (Pre-K)': 0,
              },
              {
                'Children (Elementary school)': 0,
              },
              {
                'Early Adolescents (Middle school)': 38,
              },
            ],
            beneficiary_ethnicity_percentage: [
              {
                'Asian or Pacific Islander': 74,
              },
              {
                Indigenous: 13,
              },
              {
                'Other Race/Ethnicity': 0,
              },
              {
                Black: 13,
              },
              {
                'Hispanic/Latinx': 0,
              },
            ],
            beneficiary_other_percentage: [],
            beneficiary_gender_percentage: [
              {
                ' Women/Girls': 54,
              },
              {
                'Men/Boys': 46,
              },
            ],
            preferred_location: [
              {
                country: 'Malaysia',
              },
            ],
            program_primary_outcome_name: 'Current Financial Stability',
            secondary_outcome_name: [
              'Improved Attendance and Persistence in School',
              'Improved Attendance and Persistence in School',
              'Improved Academic Attitudes, Beliefs, and Motivations',
              'Improved Academic Skills',
            ],
          },
        ],
      };
      const res = {};
      const next = jest.fn();

      await OrderController.placeOrder(req, res, next);
      expect(responseHandler).toHaveBeenCalledWith({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    });
  });
});

// jest.mock('../../utils/response', () => ({
//   responseHandler: jest.fn(),
// }));

// describe('listOrderHistory', () => {
//   beforeEach(() => {
//     jest.clearAllMocks();
//   });

//   it('should call OrderService.listOrderHistory with the user id from headers', async () => {
//     const req = {
//       headers: {
//         loggedUser: { id: 1 },
//       },
//       query: { page: 2, pageSize: 1 },
//     };
//     const res = {};
//     const next = jest.fn();

//     await OrderController.listOrderHistory(req, res, next);

//     expect(OrderService.listOrderHistory).toHaveBeenCalledWith(1, 1, 1); // Since page = 2, pageSize = 1, offset = (2 - 1) * 1 = 1
//   });

//   it('should call responseHandler with success response when OrderService resolves', async () => {
//     const req = {
//       headers: {
//         loggedUser: { id: 1 },
//       },
//       query: { page: 2, pageSize: 1 },
//     };
//     const res = {};
//     const next = jest.fn();
//     const mockOrderHistory = [
//       {
//         id: 2,
//         buyerId: 1,
//         sellerId: 2,
//         channelPartnerId: 1,
//         updatedById: null,
//         orderNumber: 123,
//         status: 'random_status',
//         settlementDate: '2024-02-19T07:32:21.638Z',
//         archiveDate: '2024-02-19T07:32:21.638Z',
//         serviceFee: 1.4,
//         total: 785,
//         orderDate: '2024-02-19T07:32:21.638Z',
//         invoiceDoc: 'random_invoice_doc',
//         noOfOutcomes: 7257,
//         createdAt: '2024-02-19T07:32:21.638Z',
//         updatedAt: '2024-02-19T07:32:21.638Z',
//         outcomeId: 3,
//         buyerOrders: {
//           name: 'Numaira',
//         },
//         sellerOrders: {
//           name: 'SELLER',
//         },
//         outcome: {
//           title: 'Improved Academic Performance',
//         },
//         programOrders: {
//           orderId: 2,
//           totalUnitsValue: 521,
//           CPO: 5,
//           PPO: '44',
//           program: {
//             id: 4,
//             title: 'Safety and freedom to children in the Philippines',
//           },
//         },
//       },
//     ];

//     OrderService.listOrderHistory.mockResolvedValue(mockOrderHistory);

//     await OrderController.listOrderHistory(req, res, next);
//     expect(parseInt(req.query.page) - 1 * parseInt(req.query.pageSize)).toBe(1); // Verify offset
//     expect(responseHandler).toHaveBeenCalledWith({
//       response: res,
//       ...SUCCESS_CODES.DEFAULT,
//       result: mockOrderHistory,
//       isSuccess: true,
//     });
//   });
// });
 */
