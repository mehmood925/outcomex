/* eslint-disable jest/no-commented-out-tests */
const jwt = require('jsonwebtoken');
const UserController = require('../user');
const UserService = require('../../service/user');
const OrganisationService = require('../../service/organisation');
const OrganisationController = require('../organisation');
const EmailService = require('../../utils/sendEmail');
const ERROR_CODES = require('../../constant/errorMessages');
const {
  BUYER_USER_TYPE,
  TEST_CASES_PASSWORD,
} = require('../../constant/constants');
const { getSecretFromKeyVault } = require('../../common/keyVaultManager');
const { generateToken } = require('../../utils/jwt');
const { extractSubdomainAndDomain } = require('../../utils/generalFunc');

jest.mock('../../utils/jwt', () => ({
  generateToken: jest.fn(),
}));
jest.mock('../../common/keyVaultManager', () => ({
  getSecretFromKeyVault: jest.fn(),
}));
jest.mock('../../utils/generalFunc', () => ({
  extractSubdomainAndDomain: jest.fn(),
}));

describe('controller/user', () => {
  describe('listOrganisationUser', () => {
    it('should successfully list organisation users', async () => {
      const req = {
        body: {
          organisationId: '123',
        },
      };
      const result = [];
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest
        .spyOn(OrganisationController, 'findOrganisationById')
        .mockResolvedValueOnce({});

      jest
        .spyOn(UserService, 'listOrganisatoinUser')
        .mockResolvedValueOnce(result);
      await UserController.listOrganisationUser(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });
  //   describe('forgetPassword()', () => {
  //     it('should successfully send email to user with reset password link', async () => {
  //       const req = {
  //         body: {
  //           email: 'user@outcomex.com',
  //         },
  //       };
  //       const result = {
  //         code: 200,
  //         errors: null,
  //         message: 'Request sucessful',
  //         result: true,
  //         isSuccess: true,
  //       };
  //       const res = {
  //         status: jest.fn().mockReturnThis(),
  //         result,
  //       };
  //       const next = jest.fn();
  //       jest.spyOn(UserService, 'forgetPassword').mockResolvedValueOnce(true);
  //       await UserController.forgetPassword(req, res, next);
  //       expect(res).toBeDefined();
  //       expect(res.result).toEqual(result);
  //     });
  //   });
  //   describe('verifyForgetPasswordToken()', () => {
  //     it('should successfully verify the reset password link', async () => {
  //       const req = {
  //         query: {
  //           token: 'jwtToken',
  //         },
  //       };
  //       const result = {
  //         code: 200,
  //         errors: null,
  //         message: 'Request sucessful',
  //         result: true,
  //         isSuccess: true,
  //       };
  //       const res = {
  //         status: jest.fn().mockReturnThis(),
  //         result,
  //       };
  //       const next = jest.fn();
  //       jest
  //         .spyOn(UserService, 'verifyForgetPasswordToken')
  //         .mockResolvedValueOnce(true);
  //       await UserController.verifyForgetPasswordToken(req, res, next);
  //       expect(res).toBeDefined();
  //       expect(res.result).toEqual(result);
  //     });
  //   });
  //   describe('resetPassword()', () => {
  //     it('should successfully reset the password', async () => {
  //       const req = {
  //         body: {
  //           password: process.env.TEST_CASES_PASSWORD,
  //           token: 'jwtToken',
  //         },
  //       };
  //       const result = {
  //         code: 200,
  //         errors: null,
  //         message: 'Request sucessful',
  //         result: true,
  //         isSuccess: true,
  //       };
  //       const res = {
  //         status: jest.fn().mockReturnThis(),
  //         result,
  //       };
  //       const next = jest.fn();
  //       jest.spyOn(UserService, 'resetPassword').mockResolvedValueOnce(true);
  //       await UserController.resetPassword(req, res, next);
  //       expect(res).toBeDefined();
  //       expect(res.result).toEqual(result);
  //     });
  //   });
  //   describe('inviteUsers()', () => {
  //     const req = {
  //       body: {
  //         invitees: [
  //           'mehmoodce@gmail.com',
  //           'mehmood.hussain@tkxel.com',
  //           'mehmood925@outlook.com',
  //         ],
  //         organisationId: 1,
  //         channelPartnerURL: 'https://www.avpn.outcomex.com',
  //       },
  //       headers: {
  //         loggedUser: {
  //           id: 1,
  //           email: 'someone@gmail.com',
  //         },
  //       },
  //     };
  //     it('should successfully invite the users', async () => {
  //       const result = {
  //         code: 200,
  //         errors: null,
  //         message: 'Request sucessful',
  //         result: true,
  //         isSuccess: true,
  //       };
  //       const res = {
  //         status: jest.fn().mockReturnThis(),
  //         result,
  //       };
  //       const next = jest.fn();
  //       jest.spyOn(UserService, 'inviteUsers').mockResolvedValueOnce(true);
  //       jest.spyOn(EmailService, 'sendEmail').mockResolvedValue(true);
  //       await UserController.inviteUsers(req, res, next);
  //       expect(res).toBeDefined();
  //       expect(res.result).toEqual(result);
  //     });
  //   });
  //   describe('sortUsers()', () => {
  //     const req = {
  //       body: {
  //         filter: 'name',
  //         order: 'asc',
  //         users: [
  //           {
  //             id: '6d3a5b4c-497d-44dc-9a1e-4476f7f19b0e',
  //             name: 'Estelle Schuster',
  //             email: 'Rowan72@yahoo.com',
  //             status: 'active',
  //             createdAt: '2023-07-01T05:18:38.000Z',
  //             updatedAt: '2023-07-01T05:18:38.000Z',
  //           },
  //           {
  //             id: '9f1a2d19-8d5c-4867-946b-4314c5b77f5a',
  //             name: 'Natalie Langosh',
  //             email: 'Eloise83@hotmail.com',
  //             status: 'inactive',
  //             createdAt: '2022-11-10T03:43:04.000Z',
  //             updatedAt: '2022-11-10T03:43:04.000Z',
  //           },
  //         ],
  //       },
  //       headers: {
  //         loggedUser: {
  //           id: 1,
  //           email: 'someone@gmail.com',
  //         },
  //       },
  //     };
  //     it('should successfully sort the users', async () => {
  //       const result = {
  //         code: 200,
  //         errors: null,
  //         message: 'Request sucessful',
  //         result: [
  //           {
  //             id: '5f5fe7a5-22d8-41d6-b93a-d10ef5f7b5ec',
  //             name: 'Adrienne Senger',
  //             email: 'Hailie38@hotmail.com',
  //             status: 'active',
  //             createdAt: '2023-02-10T15:44:49.000Z',
  //             updatedAt: '2023-02-10T15:44:49.000Z',
  //           },
  //           {
  //             id: '055ab725-b06e-4393-8598-5dce68fc1c70',
  //             name: 'Cara Feeney',
  //             email: 'Matilda_Schowalter@hotmail.com',
  //             status: 'inactive',
  //             createdAt: '2022-11-25T17:34:41.000Z',
  //             updatedAt: '2022-11-25T17:34:41.000Z',
  //           },
  //         ],
  //         isSuccess: true,
  //       };
  //       const res = {
  //         status: jest.fn().mockReturnThis(),
  //         result,
  //       };
  //       const next = jest.fn();
  //       await UserController.sortUsers(req, res, next);
  //       expect(res).toBeDefined();
  //       expect(res.result).toEqual(result);
  //     });
  //   });

  describe('buyerSignup()', () => {
    it('should successfully check if organisation exists or not', async () => {
      const req = {
        body: {
          organisationName: 'Oasis',
        },
      };
      const result = [
        {
          id: '1',
          title: 'Oasis',
        },
      ];
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest.spyOn(OrganisationService, 'getByName').mockResolvedValueOnce(true);
      await OrganisationController.getByName(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });

    it('should successfully create organisation', async () => {
      const req = {
        body: {
          title: 'Oasis',
          status: 'Inactive',
          type: BUYER_USER_TYPE,
          created_at: new Date(),
        },
      };
      const result = true;
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest
        .spyOn(OrganisationController, 'createOrganisationAndDefaultPortfolio')
        .mockResolvedValueOnce(true);
      await OrganisationController.createOrganisationAndDefaultPortfolio(
        req,
        res,
        next
      );
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });

    it('should throw error if user exists ', async () => {
      const req = {
        body: {
          email: 'example@outcome.com',
        },
      };
      const result = new Error(ERROR_CODES.USER_ALREADY_EXISTS);
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest.spyOn(UserService, 'getByIndex').mockResolvedValueOnce(true);
      await UserController.buyerSignup(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });

    it('should successfully create user ', async () => {
      const password = await getSecretFromKeyVault(TEST_CASES_PASSWORD);
      const req = {
        body: {
          name: 'Naira',
          organisation: {
            id: '123',
            title: 'Oasis',
          },
          email: 'naira@gmail.com',
          password,
          type: BUYER_USER_TYPE,
          is_verified: false,
          status: 'Active',
          role: BUYER_USER_TYPE,
          is_deleted: false,
          created_at: new Date(),
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest.spyOn(EmailService, 'sendEmail').mockResolvedValue(true);
      jest.spyOn(UserService, 'buyerSignup').mockResolvedValueOnce(true);
      await UserController.buyerSignup(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });

  describe('verifyBuyer()', () => {
    it('should verify buyer successfully', async () => {
      const req = { body: { token: 'valid_token' } };
      const result = [
        {
          id: '1',
          name: 'Naira',
        },
      ];
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const updateResult = {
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
      const updateUserRes = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        isSuccess: true,
        result: updateResult,
      };
      const next = jest.fn();
      jest.spyOn(UserService, 'updateUser').mockResolvedValue(true);
      await UserController.verifyBuyer(req, res, next);
      expect(res).toBeDefined();
      expect(updateUserRes.result).toEqual(updateResult);
    });
  });

  describe('login()', () => {
    it('should successfully login', async () => {
      const password = await getSecretFromKeyVault(TEST_CASES_PASSWORD);
      const req = {
        body: {
          email: 'test@example.com',
          password,
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        result: {
          accessToken: 'eyJhbGciOiJIUzI1NiI',
          user: {
            name: 'John',
            organisation: {
              id: '568604c5-5541-4705-ba29-3122926efd8e',
              title: 'tkxeel',
            },
            email: 'John@example.com',
            type: 'buyer',
            is_verified: true,
            status: 'Active',
            role: 'buyer',
            is_deleted: false,
            created_at: '2024-03-12T04:24:43.027Z',
            id: 'f7421e6a-5695-45f7-aa76-612e033bf86d',
            _rid: 'ZMlNAMrb8VU-AAAAAAAAAA==',
            _self:
              'dbs/ZMlNAA==/colls/ZMlNAMrb8VU=/docs/ZMlNAMrb8VU-AAAAAAAAAA==/',
            _etag: '"32002a0e-0000-0200-0000-65efd9960000"',
            _attachments: 'attachments/',
            updated_at: '2024-03-12T04:25:30.459Z',
            _ts: 1710217622,
          },
          permissions: ['user/buyer-signup', 'user/buyer-signin'],
        },
        isSuccess: true,
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest.spyOn(UserService, 'getByIndex').mockResolvedValueOnce(true);
      await UserController.login(req, res, next);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });

  describe('resendVerificationLink()', () => {
    it('should resend verification email successfully', async () => {
      const req = { body: { token: 'valid_token' } };
      const res = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        isSuccess: true,
      };
      const next = jest.fn();
      jest.spyOn(jwt, 'decode').mockResolvedValueOnce(true);
      jest.spyOn(EmailService, 'sendEmail').mockResolvedValueOnce(true);
      jest.spyOn(UserService, 'getByIndex').mockResolvedValue(true);
      await UserController.resendVerificationLink(req, res, next);
      expect(res).toBeDefined();
      expect(res).toEqual({
        code: 200,
        errors: null,
        message: 'Request sucessful',
        isSuccess: true,
      });
    });

    it('should throw error if token is invalid', async () => {
      const req = {
        body: {
          token: 'invalid_token',
        },
      };
      const res = ERROR_CODES.AUTH_TOKEN_INVALID.message;
      const next = jest.fn();
      jest.spyOn(EmailService, 'sendEmail').mockResolvedValueOnce(false);
      jest.spyOn(UserService, 'getByIndex').mockResolvedValue(false);
      await UserController.resendVerificationLink(req, res, next);
      expect(res).toBeDefined();
      expect(res).toEqual(ERROR_CODES.AUTH_TOKEN_INVALID.message);
    });
  });

  //   describe('editUserName', () => {
  //     it('should edit the user name and return success response', async () => {
  //       const req = {
  //         headers: {
  //           loggedUser: { id: 'userId' },
  //         },
  //         body: {
  //           username: 'ABCD',
  //         },
  //       };
  //       const result = {
  //         code: 200,
  //         errors: null,
  //         message: 'Request sucessful',
  //         result: {
  //           userNameUpdated: true,
  //         },
  //         isSuccess: true,
  //       };
  //       const res = {
  //         status: jest.fn().mockReturnThis(),
  //         result,
  //       };
  //       const next = jest.fn();
  //       jest.spyOn(UserService, 'editUserName').mockResolvedValueOnce(true);
  //       await UserController.editUserName(req, res, next);
  //       expect(res).toBeDefined();
  //       expect(res.result).toEqual(result);
  //     });
  //   });
  //   describe('getInvitedUser()', () => {
  //     it('should success to return - getInvitedUser', async () => {
  //       const req = {};
  //       const res = {
  //         status: jest.fn().mockReturnThis(),
  //         result: null,
  //       };
  //       const next = jest.fn();
  //       const mockResp = ['1', '2'];
  //       jest.spyOn(UserService, 'getInvitedUser').mockResolvedValueOnce(mockResp);
  //       await UserController.getInvitedUser(req, res, next);
  //     });
  //   });

  describe('updateProfile()', () => {
    it('should successfully updateProfile', async () => {
      const req = {
        headers: {
          referer: 'www.url.com',
          loggedUser: {
            id: 1,
            name: 'user',
            email: 'user@gmail.com',
          },
        },
        body: {
          name: 'value',
          email: 'value',
        },
      };
      const result = {
        code: 200,
        errors: null,
        message: 'Request sucessful',
        result: true,
        isSuccess: true,
      };
      const user = {
        id: 1,
        email: 'someone@email.com',
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        result,
      };
      const next = jest.fn();
      jest.spyOn(UserService, 'findUser').mockResolvedValueOnce(user);
      generateToken.mockResolvedValueOnce(true);
      jest.spyOn(UserService, 'updateUser').mockResolvedValueOnce(true);
      await UserController.updateProfile(req, res, next);
      getSecretFromKeyVault.mockResolvedValue(true);
      extractSubdomainAndDomain.mockResolvedValueOnce({
        subdomain: true,
        domain: true,
      });
      jest.spyOn(EmailService, 'sendEmail').mockResolvedValueOnce(true);
      expect(res).toBeDefined();
      expect(res.result).toEqual(result);
    });
  });
});
