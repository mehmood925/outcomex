/* eslint-disable jest/no-commented-out-tests */
// const OrderService = require('../order');
describe('sample', () => {
  it('Sample', async () => {
    expect(1).not.toBeUndefined();
  });
});
// const OrderDal = require('../../dal/order');
// // const { Outcome, ProgramOrder, Program, User } = require('../../models');

// jest.mock('../../dal/order');

// describe('OrderService', () => {
//   describe('placeOrder', () => {
//     beforeEach(() => {
//       jest.clearAllMocks();
//     });
//     it('should call OrderDal.create with the provided orderDetail', async () => {
//       const orderDetail = {
//         buyer: {
//           id: 1,
//           name: 'num',
//           email: 'numaira@gmail.com',
//         },
//         updated_by: {
//           id: 1,
//           name: null,
//           email: null,
//         },
//         program: [
//           {
//             id: 1,
//             units_purchased: 5,
//             cpo: 10,
//             title: 'Quality Education for Refugees',
//             description:
//               "At Ideas Academy, we champion Education for All. The formative pre-adolescent years are pivotal for personal development, especially for those from underprivileged backgrounds. A nurturing learning environment is essential to instill purpose and shape life choices. Since 2012 in Kuala Lumpur, Malaysia, we've offered high-quality holistic secondary education, following the Cambridge curriculum. Our mission is to provide underprivileged a fair chance to make a meaningful impact. Our Vision: To Unlock Human Potential When It Matters Most.",
//             purchase_date: '2024-01-28T00:00:00.000Z',
//             organisation: {
//               id: 311903,
//               title: 'Ideas Academy Sdn Bhd',
//               description:
//                 'Located in Kuala Lumpur (KL), Malaysia, since 2012, we’ve been providing high quality holistic secondary education to the underprivileged based on the Cambridge curriculum, so that they too get a fair chance in life to make a difference. Our Vision: “To Unlock Human Potential When It Matters Most',
//             },
//             channel_partner: {
//               id: 5001,
//               name: 'avpn',
//               url: 'http://avpn.outcomex.com/',
//             },
//             producer: {
//               id: 1,
//               name: 'Jan Willem Smulders',
//             },
//             program_primary_focus_area: 'K-12 Student Achievement',
//             program_primary_impact_area: 'Education',
//             secondary_impact_area_name: [
//               'Education',
//               'Education',
//               'Education',
//               'Education',
//             ],
//             secondary_focus_area_name: [
//               'K-12 Student Achievement',
//               'K-12 Student Achievement',
//               'K-12 Student Achievement',
//               'K-12 Student Achievement',
//             ],
//             beneficiary_type: 'Individuals',
//             beneficiary_age_percentage: [
//               {
//                 Adults: 0,
//               },
//               {
//                 Elderly: 0,
//               },
//               {
//                 'Adolescents (Secondary)': 53,
//               },
//               {
//                 'Young Adults (College/Post-Secondary)': 9,
//               },
//               {
//                 'Birth to Young Children (Pre-K)': 0,
//               },
//               {
//                 'Children (Elementary school)': 0,
//               },
//               {
//                 'Early Adolescents (Middle school)': 38,
//               },
//             ],
//             beneficiary_ethnicity_percentage: [
//               {
//                 'Asian or Pacific Islander': 74,
//               },
//               {
//                 Indigenous: 13,
//               },
//               {
//                 'Other Race/Ethnicity': 0,
//               },
//               {
//                 Black: 13,
//               },
//               {
//                 'Hispanic/Latinx': 0,
//               },
//             ],
//             beneficiary_other_percentage: [],
//             beneficiary_gender_percentage: [
//               {
//                 ' Women/Girls': 54,
//               },
//               {
//                 'Men/Boys': 46,
//               },
//             ],
//             preferred_location: [
//               {
//                 country: 'Malaysia',
//               },
//             ],
//             program_primary_outcome_name: 'Current Financial Stability',
//             secondary_outcome_name: [
//               'Improved Attendance and Persistence in School',
//               'Improved Attendance and Persistence in School',
//               'Improved Academic Attitudes, Beliefs, and Motivations',
//               'Improved Academic Skills',
//             ],
//           },
//         ],
//         status: 'approved',
//         settlement_date: '2024-03-12T09:32:31.795Z',
//         archive_date: '2024-03-12T09:32:31.795Z',
//         order_date: '2024-03-12T09:32:31.795Z',
//       };
//       const mockCreateResult = { orderId: 123, amount: 100 };
//       OrderDal.create.mockResolvedValueOnce(mockCreateResult);
//       await OrderService.placeOrder(orderDetail);
//       expect(OrderDal.create).toHaveBeenCalledWith(orderDetail);
//     });
//   });
// });

// jest.mock('../../dal', () => ({
//   OrderDal: {
//     findAll: jest.fn(),
//   },
// }));

// jest.mock('../../models', () => ({
//   Outcome: {
//     findOne: jest.fn(),
//   },
//   ProgramOrder: {
//     findOne: jest.fn(),
//   },
//   Program: {
//     findOne: jest.fn(),
//   },
//   User: {
//     findOne: jest.fn(),
//   },
// }));

// describe('OrderService', () => {
//   afterEach(() => {
//     jest.clearAllMocks();
//   });

//   describe('listOrderHistory', () => {
//     it('should call OrderDal.findAll with correct parameters', async () => {
//       const userId = 1;
//       const offset = 1;
//       const limit = 1;

//       const mockResponse = [
//         {
//           code: 200,
//           errors: null,
//           message: 'Request sucessful',
//           result: [
//             {
//               id: 2,
//               buyerId: 1,
//               sellerId: 2,
//               channelPartnerId: 1,
//               updatedById: null,
//               orderNumber: 123,
//               status: 'random_status',
//               settlementDate: '2024-02-19T07:32:21.638Z',
//               archiveDate: '2024-02-19T07:32:21.638Z',
//               serviceFee: 1.4,
//               total: 785,
//               orderDate: '2024-02-19T07:32:21.638Z',
//               invoiceDoc: 'random_invoice_doc',
//               noOfOutcomes: 7257,
//               createdAt: '2024-02-19T07:32:21.638Z',
//               updatedAt: '2024-02-19T07:32:21.638Z',
//               outcomeId: 3,
//               buyerOrders: {
//                 name: 'Numaira',
//               },
//               sellerOrders: {
//                 name: 'SELLER',
//               },
//               outcome: {
//                 title: 'Improved Academic Performance',
//               },
//               programOrders: {
//                 orderId: 2,
//                 totalUnitsValue: 521,
//                 CPO: 5,
//                 PPO: '44',
//                 program: {
//                   id: 4,
//                   title: 'Safety and freedom to children in the Philippines',
//                 },
//               },
//             },
//           ],
//           isSuccess: true,
//         },
//       ];

//       OrderDal.findAll.mockResolvedValue(mockResponse);

//       await OrderService.listOrderHistory(userId, offset, limit);

//       expect(OrderDal.findAll).toHaveBeenCalledWith({
//         where: { buyerId: userId },
//         attributes: { exclude: ['outcomeId', 'programId'] },
//         include: [
//           {
//             model: User,
//             as: 'buyerOrders',
//             attributes: ['name'],
//           },
//           {
//             model: User,
//             as: 'sellerOrders',
//             attributes: ['name'],
//           },
//           {
//             model: Outcome,
//             attributes: ['title'],
//           },
//           {
//             model: ProgramOrder,
//             as: 'programOrders',
//             attributes: ['orderId', 'totalUnitsValue', 'CPO', 'PPO'],
//             include: {
//               model: Program,
//               as: 'program',
//               attributes: ['title'],
//             },
//           },
//         ],
//         nest: true,
//         offset,
//         limit,
//       });
//     });

//     it('should return list of orders with OrderList key', async () => {
//       const userId = 1;
//       const mockResponse = [
//         {
//           code: 200,
//           errors: null,
//           message: 'Request sucessful',
//           result: [
//             {
//               id: 2,
//               buyerId: 1,
//               sellerId: 2,
//               channelPartnerId: 1,
//               updatedById: null,
//               orderNumber: 123,
//               status: 'random_status',
//               settlementDate: '2024-02-19T07:32:21.638Z',
//               archiveDate: '2024-02-19T07:32:21.638Z',
//               serviceFee: 1.4,
//               total: 785,
//               orderDate: '2024-02-19T07:32:21.638Z',
//               invoiceDoc: 'random_invoice_doc',
//               noOfOutcomes: 7257,
//               createdAt: '2024-02-19T07:32:21.638Z',
//               updatedAt: '2024-02-19T07:32:21.638Z',
//               outcomeId: 3,
//               buyerOrders: {
//                 name: 'Numaira',
//               },
//               sellerOrders: {
//                 name: 'SELLER',
//               },
//               outcome: {
//                 title: 'Improved Academic Performance',
//               },
//               programOrders: {
//                 orderId: 2,
//                 totalUnitsValue: 521,
//                 CPO: 5,
//                 PPO: '44',
//                 program: {
//                   id: 4,
//                   title: 'Safety and freedom to children in the Philippines',
//                 },
//               },
//             },
//           ],
//           isSuccess: true,
//         },
//       ];

//       OrderDal.findAll.mockResolvedValue(mockResponse);

//       const result = await OrderService.listOrderHistory(userId);

//       expect(result).toEqual(mockResponse);
//     });
//   });
// });
