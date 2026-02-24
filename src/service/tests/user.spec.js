/* eslint-disable jest/no-commented-out-tests */
const UserService = require('../user');
const UserDal = require('../../dal/user');
const { BUYER_USER_TYPE } = require('../../constant/constants');

// const jwt = require('jsonwebtoken');
// const EmailService = require('../../utils/sendEmail');
// const ERROR_CODES = require('../../constant/errorMessages');
// const CustomError = require('../../utils/error');
// jest.mock("../../service/external/p2p-client")

// jest.mock('jsonwebtoken', () => ({
//   sign: jest.fn(),
//   verify: jest.fn(),
// }));
jest.mock('../../dal/user', () => ({
  create: jest.fn(),
  update: jest.fn(),
  listOrganisationUser: jest.fn(),
  //   AccountVerificationOtpDal: {
  //     findOne: jest.fn(),
  //     create: jest.fn(),
  //     update: jest.fn(),
  //     destroy: jest.fn(),
  //   },
  //   InvitationDal: {
  //     bulkCreate: jest.fn(),
  //     findAll: jest.fn(),
  //   },
}));

describe('service/UserService', () => {
  beforeEach(() => {
    UserDal.create.mockReset();
    UserDal.update.mockReset();
    //   AccountVerificationOtpDal.findOne.mockReset();
    //   AccountVerificationOtpDal.create.mockReset();
    //   AccountVerificationOtpDal.update.mockReset();
    //   AccountVerificationOtpDal.destroy.mockReset();
    //   InvitationDal.bulkCreate.mockReset();
  });
  afterEach(() => {
    jest.resetAllMocks();
  });
  describe('listOrganisatoinUser', () => {
    it('should successfully list organisation users', async () => {
      const organisationId = '1234';
      const users = [];
      UserDal.retrieveOrganizationUsersPaginated.mockResolvedValueOnce(users);
      const result = await UserService.listOrganisatoinUser({
        organisationId,
      });
      expect(result).toEqual(users);
      expect(UserDal.retrieveOrganizationUsersPaginated).toHaveBeenCalled();
    });
  });

  //   describe('forgetPassword()', () => {
  //     it(`should return true`, async () => {
  //       UserDal.findOne.mockResolvedValueOnce(null);
  //       const response = await UserService.forgetPassword({
  //         email: 'user@outcomex.com',
  //       });
  //       expect(response).toBeDefined();
  //       expect(response).toEqual(true);
  //     });
  //     it(`should return true`, async () => {
  //       UserDal.findOne.mockResolvedValueOnce({
  //         id: 1,
  //         email: 'user@outcomex.com',
  //       });
  //       jest.spyOn(jwt, 'sign').mockResolvedValueOnce('jwtToken');
  //       AccountVerificationOtpDal.findOne.mockResolvedValueOnce(null);
  //       AccountVerificationOtpDal.create.mockResolvedValueOnce(true);
  //       jest.spyOn(EmailService, 'sendEmail').mockResolvedValueOnce(true);
  //       const response = await UserService.forgetPassword({
  //         email: 'user@outcomex.com',
  //       });
  //       expect(response).toBeDefined();
  //       expect(response).toEqual(true);
  //     });
  //     it(`should return true`, async () => {
  //       UserDal.findOne.mockResolvedValueOnce({
  //         id: 1,
  //         email: 'user@outcomex.com',
  //       });
  //       jest.spyOn(jwt, 'sign').mockResolvedValueOnce('jwtToken');
  //       AccountVerificationOtpDal.findOne.mockResolvedValueOnce(true);
  //       AccountVerificationOtpDal.update.mockResolvedValueOnce(true);
  //       jest.spyOn(EmailService, 'sendEmail').mockResolvedValueOnce(true);
  //       const response = await UserService.forgetPassword({
  //         email: 'user@outcomex.com',
  //       });
  //       expect(response).toBeDefined();
  //       expect(response).toEqual(true);
  //     });
  //   });
  //   describe('verifyForgetPasswordToken()', () => {
  //     it(`should return error ${ERROR_CODES.TOKEN_VALIDATION_FAILED.message}`, async () => {
  //       try {
  //         AccountVerificationOtpDal.findOne.mockResolvedValueOnce(null);
  //         await UserService.verifyForgetPasswordToken({
  //           otp: 'user@outcomex.com',
  //         });
  //       } catch (error) {
  //         expect(error.message).toBeDefined();
  //         expect(error.message).toBe(ERROR_CODES.TOKEN_VALIDATION_FAILED.message);
  //       }
  //     });
  //     it(`should return error ${ERROR_CODES.TOKEN_VALIDATION_FAILED.message}`, async () => {
  //       try {
  //         AccountVerificationOtpDal.findOne.mockResolvedValueOnce(true);
  //         jest
  //           .spyOn(jwt, 'verify')
  //           .mockResolvedValueOnce(
  //             new Error(ERROR_CODES.TOKEN_VALIDATION_FAILED)
  //           );
  //         await UserService.verifyForgetPasswordToken({
  //           otp: 'user@outcomex.com',
  //         });
  //       } catch (error) {
  //         expect(error.message).toBeDefined();
  //         expect(error.message).toBe(ERROR_CODES.TOKEN_VALIDATION_FAILED.message);
  //       }
  //     });
  //     it(`should return true`, async () => {
  //       AccountVerificationOtpDal.findOne.mockResolvedValueOnce(true);
  //       jest.spyOn(jwt, 'verify').mockResolvedValueOnce(true);
  //       const response = await UserService.verifyForgetPasswordToken({
  //         otp: 'user@outcomex.com',
  //       });
  //       expect(response).toBeDefined();
  //       expect(response).toEqual(true);
  //     });
  //   });
  //   describe('resetPassword()', () => {
  //     it(`should return error ${ERROR_CODES.TOKEN_VALIDATION_FAILED.message}`, async () => {
  //       try {
  //         jest.spyOn(jwt, 'verify').mockResolvedValueOnce({ userId: 1 });
  //         AccountVerificationOtpDal.findOne.mockResolvedValueOnce(null);
  //         await UserService.resetPassword({
  //           password: 'xxxxxxxx',
  //           token: 'jwtToken',
  //         });
  //       } catch (error) {
  //         expect(error.message).toBeDefined();
  //         expect(error.message).toBe(ERROR_CODES.TOKEN_VALIDATION_FAILED.message);
  //       }
  //     });
  //     it(`should return error ${ERROR_CODES.TOKEN_VALIDATION_FAILED.message}`, async () => {
  //       try {
  //         jest.spyOn(jwt, 'verify').mockResolvedValueOnce({ userId: 1 });
  //         AccountVerificationOtpDal.findOne.mockResolvedValueOnce(true);
  //         AccountVerificationOtpDal.destroy.mockResolvedValueOnce(true);
  //         UserDal.update.mockResolvedValueOnce(
  //           new Error(ERROR_CODES.TOKEN_VALIDATION_FAILED.message)
  //         );
  //         await UserService.resetPassword({
  //           password: 'xxxxxxxx',
  //           token: 'jwtToken',
  //         });
  //       } catch (error) {
  //         expect(error.message).toBeDefined();
  //         expect(error.message).toBe(ERROR_CODES.TOKEN_VALIDATION_FAILED.message);
  //       }
  //     });
  //     it(`should return true`, async () => {
  //       jest.spyOn(jwt, 'verify').mockResolvedValueOnce({ userId: 1 });
  //       AccountVerificationOtpDal.findOne.mockResolvedValueOnce(true);
  //       AccountVerificationOtpDal.destroy.mockResolvedValueOnce(true);
  //       UserDal.update.mockResolvedValueOnce(true);
  //       const response = await UserService.resetPassword({
  //         password: 'xxxxxxxx',
  //         token: 'jwtToken',
  //       });
  //       expect(response).toBeDefined();
  //       expect(response).toEqual(true);
  //     });
  //   });
  //   describe('inviteUsers()', () => {
  //     it(`should return error ${ERROR_CODES.INTERNAL_SERVER_ERROR.message}`, async () => {
  //       try {
  //         InvitationDal.bulkCreate.mockResolvedValueOnce(null);
  //         await UserService.inviteUsers([1, 2, 3]);
  //       } catch (error) {
  //         expect(error.message).toBeDefined();
  //         expect(error.message).toBe(ERROR_CODES.INTERNAL_SERVER_ERROR.message);
  //       }
  //     });
  //     it(`should return true`, async () => {
  //       InvitationDal.bulkCreate.mockResolvedValueOnce(true);
  //       const response = await UserService.inviteUsers([1, 2, 3]);
  //       expect(response).toBeDefined();
  //       expect(response).toEqual(true);
  //     });
  //   });

  describe('buyerSignup()', () => {
    it(`should create user successfully`, async () => {
      UserDal.create.mockResolvedValueOnce(true);
      const response = await UserService.createUser({
        name: 'Naira',
        organisation: {
          id: '123',
          title: 'Oasis',
        },
        email: 'naira@gmail.com',
        password: process.env.TEST_CASES_PASSWORD,
        type: BUYER_USER_TYPE,
        is_verified: false,
        status: 'Active',
        role: BUYER_USER_TYPE,
        is_deleted: false,
        created_at: new Date(),
      });
      expect(response).toBeDefined();
      expect(response).toEqual(true);
    });
  });

  describe('update()', () => {
    it(`should update user successfully`, async () => {
      const res = {
        name: 'Naira',
        organisation: {
          id: 'e1ddafc7-f312-49e4-b312-e3df0e578db6',
          title: 'tkxeel',
        },
        email: 'naira@gmail.com',
        type: 'buyer',
        is_verified: true,
        status: 'Active',
        role: 'buyer',
        is_deleted: false,
        created_at: '2024-03-13T07:39:26.926Z',
        id: '95c45fe6-a914-4202-89ad-f244fb0693a0',
        _rid: 'ZMlNAMrb8VVRAAAAAAAAAA==',
        _self: 'dbs/ZMlNAA==/colls/ZMlNAMrb8VU=/docs/ZMlNAMrb8VVRAAAAAAAAAA==/',
        _etag: '"050035da-0000-0200-0000-65f158b40000"',
        _attachments: 'attachments/',
        updated_at: '2024-03-13T07:40:08.089Z',
        _ts: 1710315700,
      };
      UserDal.update.mockResolvedValueOnce(res);
      const response = await UserService.updateUser('1', {
        name: 'Naira',
        organisation: {
          id: '123',
          title: 'Oasis',
        },
        id: '1',
        email: 'naira@gmail.com',
        password: process.env.TEST_CASES_PASSWORD,
        type: BUYER_USER_TYPE,
        is_verified: false,
        status: 'Active',
        role: BUYER_USER_TYPE,
        is_deleted: false,
        created_at: new Date(),
      });
      expect(response).toBeDefined();
      expect(response).toEqual(res);
    });
  });

  // describe('getInvitedUser', () => {
  //   it('should return invited users for a given organization ID', async () => {
  //     const organizationId = 123; // Organization ID for testing
  //     const mockInvitedUsers = [
  //       { id: 1, email: 'user1@example.com', organisationId: 123 },
  //       { id: 2, email: 'user2@example.com', organisationId: 123 },
  //     ]; // Mocked invited users data
  //     // Mock the implementation of InvitationDal.findAll method to return mockInvitedUsers
  //     InvitationDal.findAll.mockResolvedValue(mockInvitedUsers);
  //     // Call the function to be tested with the organizationId
  //     const result = await UserService.getInvitedUser(organizationId);
  //     // Assert that the function returns the expected result
  //     expect(result).toEqual(mockInvitedUsers);
  //   });
  // });
  //   describe('editUserName', () => {
  //     it('should update the user name and return success response', async () => {
  //       const updatedUserMock = [
  //         {
  //           id: 1,
  //           igId: null,
  //           defaultCurrencyId: null,
  //           roleId: 3,
  //           organisationId: 1,
  //           invitedById: null,
  //           name: 'XYZ',
  //           email: 'XYZ@gmail.com',
  //           status: 'Active',
  //           type: 'buyer',
  //           footPrint: null,
  //           joinedDate: null,
  //           image: null,
  //           isVerified: true,
  //           isDeleted: false,
  //           createdAt: '2024-02-14T13:40:02.073Z',
  //           updatedAt: '2024-02-15T08:08:57.827Z',
  //         },
  //       ];
  //       UserDal.updateById.mockResolvedValueOnce(true);
  //       UserDal.findAll.mockResolvedValue(updatedUserMock);
  //       const response = await UserService.editUserName(1, 'ABCD');
  //       expect(UserDal.updateById).toHaveBeenCalledWith(1, { name: 'ABCD' });
  //       expect(UserDal.findAll).toHaveBeenCalledWith({
  //         where: { id: 1 },
  //         attributes: { exclude: ['password'] },
  //       });
  //       expect(response).toBeDefined();
  //       expect(response).toEqual({
  //         updatedUser: updatedUserMock,
  //         userNameUpdated: true,
  //       });
  //     });
  //     it('should throw CustomError with NOT_FOUND code if UserDal.updateById returns falsy value', async () => {
  //       const id = 1;
  //       const username = 'ABCD';
  //       const mockedResponse = null;
  //       UserDal.updateById.mockResolvedValue(mockedResponse);
  //       await expect(UserService.editUserName(id, username)).rejects.toThrowError(
  //         new CustomError(ERROR_CODES.NOT_FOUND)
  //       );
  //       expect(UserDal.updateById).toHaveBeenCalledWith(id, { name: username });
  //     });
  //   });
});
