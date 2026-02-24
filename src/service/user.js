const bcrypt = require('bcrypt');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const UserDal = require('../dal/user');
const DefaultDataDal = require('../dal/role');
const {
  FRONT_END_URL,
  RESET_PASSWORD_SUBJECT,
  ACTIVE,
} = require('../constant/constants');
const { decodeToken, generateTokenInHourTime } = require('../utils/jwt');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');
const EmailService = require('../utils/sendEmail');
const {
  forgetPasswordEmailTemplate,
  forgetPasswordAdminEmailTemplate,
} = require('../utils/emailTemplate');

class UserService {
  static async createUser(req) {
    try {
      await UserDal.create(req);
      return true;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async userSignup(nameParam, emailParam, roleParam, rawPasswordParam) {
    try {
      const createUser = {
        name: nameParam,
        organisation: {
          id: '00000000-0000-0000-0000-000000000000',
          description: null,
          title: roleParam === 'oxAdmin' ? 'OutcomesX' : null,
          is_deleted: false,
        },
        email: emailParam,
        password: await bcrypt.hash(rawPasswordParam, 10),
        role: roleParam,
        type: roleParam,
        is_verified: true,
        is_deleted: false,
        terms_accepted: true,
        status: ACTIVE,
        created_at: new Date(),
      };
      await UserDal.create(createUser);
      return true;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getInvitedUserByParam(parameter, value) {
    try {
      const user = await UserDal.getInvitedUserByIndex(parameter, value);
      return user;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByIndex(parameter, value) {
    try {
      const user = await UserDal.getByIndex(parameter, value);
      return user;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getUserPermissions(parameter, value) {
    try {
      const permissions = await DefaultDataDal.getByIndex(parameter, value);
      return permissions;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async updateUser(userId, data) {
    try {
      const updatedUser = await UserDal.update(userId, data);
      return updatedUser;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async listOrganisationUsers(organisationId, pageSize, token, userId) {
    try {
      const result = await UserDal.retrieveOrganizationUsersPaginated(
        organisationId,
        pageSize,
        token,
        userId
      );
      if (result.users.length > 0) {
        return result;
      }
      return [];
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async retrieveOrganizationUsers(organisationId) {
    try {
      const user = await UserDal.retrieveOrganizationUsers(organisationId);
      return user;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async findUser(params) {
    const user = await UserDal.getByIndex('id', params.id);
    if (user.length === 0) throw new CustomError(ERROR_CODES.USER_NOT_FOUND);
    return user[0];
  }

  static async deleteUserByDocumentId(documentId) {
    try {
      await UserDal.deleteByDocumentId(documentId);
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async inviteUsers(params) {
    const result = await UserDal.createInvitedUsers(params);
    return result;
  }

  static async forgetPassword(
    userData,
    baseUrl,
    storageConName,
    domain,
    subDomain,
    isAdminInitiated
  ) {
    try {
      EmailService.sendEmail(
        userData.email,
        RESET_PASSWORD_SUBJECT,
        isAdminInitiated
          ? forgetPasswordAdminEmailTemplate(
              userData.name,
              await UserService.composeResetPasswordLink(userData),
              baseUrl,
              storageConName,
              domain,
              subDomain
            )
          : forgetPasswordEmailTemplate(
              userData.name,
              await UserService.composeResetPasswordLink(userData),
              baseUrl,
              storageConName,
              domain,
              subDomain
            )
      );
      return true;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async composeResetPasswordLink(userData) {
    return `${await getSecretFromKeyVault(FRONT_END_URL)}/reset-password?verifyToken=${await generateTokenInHourTime({ email: userData.email, documentId: userData.id }, '100y')}`;
  }

  static async resetPassword(params) {
    try {
      const decoded = decodeToken(params.token);
      const user = await UserDal.getByIndex('email', decoded.data.email);
      if (user.length === 0) {
        throw new CustomError(ERROR_CODES.USER_NOT_FOUND);
      }
      await UserDal.updateByPatch(
        decoded.data.documentId,
        await bcrypt.hash(params.password, 10),
        'password'
      );
      return user[0].role;
    } catch (error) {
      throw new CustomError(ERROR_CODES.AUTH_TOKEN_INVALID);
    }
  }

  static async getAllUsersFiltersForAdmin() {
    const users = await UserDal.getAllUsersFiltersForAdmin();
    const { organisations, userStatuses, channelPartners } =
      UserService.mapDistinctUserFilterData(users);
    return {
      organisations: [...organisations],
      userStatuses: [...userStatuses],
      channelPartners: [...channelPartners],
    };
  }

  static mapDistinctUserFilterData(result) {
    const organisations = new Set();
    const userStatuses = new Set();
    const channelPartners = new Set();

    result?.forEach((users) => {
      if (users?.organisation && users?.organisation !== null) {
        organisations.add(users.organisation);
      }
      if (users?.status && users?.status !== null) {
        userStatuses.add(users.status);
      }
      if (users?.channel && users?.channel !== null) {
        channelPartners.add(users.channel);
      }
    });

    return { organisations, userStatuses, channelPartners };
  }

  static async getAllUsersofAllOrganisationsForAdmin(
    key,
    pageSize,
    token,
    filters
  ) {
    const result = UserDal.getAllUsersofAllOrganisations(
      key,
      pageSize,
      token,
      filters
    );
    return result;
  }

  static async getAllUsersofAllOrganisationsByType(type, pageSize, token) {
    const result = UserDal.getAllUsersofAllOrganisationsByType(
      type,
      pageSize,
      token
    );
    return result;
  }

  static async updateLastActive(userId, date) {
    const result = await UserDal.updateByPatch(userId, date, 'last_active');
    return result;
  }

  static async softDeleteUser(userId) {
    const result = await UserDal.updateByPatchMultiple(
      userId,
      await UserService.prepareUpdatePayload()
    );
    return result;
  }

  static async prepareUpdatePayload() {
    return [
      {
        op: 'set',
        path: `/is_deleted`,
        value: true,
      },
      {
        op: 'set',
        path: `/organisation/is_deleted`,
        value: true,
      },
    ];
  }

  static async listAllAdmins() {
    const data = await UserDal.listAllAdmins();
    if (data.length === 0) {
      throw new CustomError(ERROR_CODES.ADMIN_USER_NOT_FOUND);
    }
    return data;
  }

  static async listOrganisationAssociatedUsers(organisationId) {
    return UserDal.listOrganisationAssociatedUsers(organisationId);
  }

  static async validateInvitees(invitees) {
    return UserDal.validateInvitees(invitees);
  }

  static async listAdmins(pageSize, token, userId) {
    try {
      const result = await UserDal.listAdminsPaginated(pageSize, token, userId);
      if (result.users.length > 0) {
        return result;
      }
      return [];
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async validateUserOrganisation(organisationId, userId) {
    const user = await UserDal.validateBuyerOrganisation(
      organisationId,
      userId
    );
    if (!user?.length) {
      throw new CustomError(ERROR_CODES.UNAUTHORIZED);
    }
    return true;
  }

  static async updateAllUsers(usersPayload) {
    await UserDal.updateAllUsers(usersPayload);
  }

  static prepareUsersPayload(users, status, startIndex, endIndex) {
    const operationInput = users.slice(startIndex, endIndex).map((user) => ({
      id: user.id,
      operationType: 'Replace',
      resourceBody: {
        ...user,
        status,
        updated_at: new Date(),
      },
    }));
    return operationInput;
  }

  static async updateInBulk(users, status) {
    const batchSize = 100;
    let currentIndex = 0;

    const updateBatch = async (startIndex, endIndex) => {
      const usersPayload = UserService.prepareUsersPayload(
        users,
        status,
        startIndex,
        endIndex
      );
      await UserService.updateAllUsers(usersPayload);
    };

    const processBatch = async () => {
      /* eslint-disable no-await-in-loop */
      while (currentIndex < users.length) {
        const endIndex = Math.min(currentIndex + batchSize, users.length);
        await updateBatch(currentIndex, endIndex);
        currentIndex = endIndex;
      }
      /* eslint-enable no-await-in-loop */
    };

    await processBatch();
  }

  static handleUserStatus(status, organisationId) {
    return new Promise((resolve, reject) => {
      UserDal.getUsersByStatus(organisationId)
        .then((users) => UserService.updateInBulk(users, status))
        .then(() => resolve(true))
        .catch((error) => reject(error));
    });
  }

  static async deleteUser(userId) {
    await UserDal.delete(userId);
    return true;
  }

  static async updateByPatch(userId, data, keyToUpdate) {
    return UserDal.updateByPatch(userId, data, keyToUpdate);
  }

  static async getOxAdmins() {
    return UserDal.getOxAdmins();
  }

  static async getSellerOrganisationUsers(organisationId) {
    return UserDal.getSellerOrganisationUsers(organisationId);
  }
}

module.exports = UserService;
