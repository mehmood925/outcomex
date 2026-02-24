const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');
const UserService = require('../service/user');
const CustomError = require('../utils/error');
const OrganisationController = require('./organisation');
const SUCCESS_CODES = require('../constant/successMessage');
const EmailService = require('../utils/sendEmail');
const { verificationEmailTemplate } = require('../utils/emailTemplate');
const { responseHandler } = require('../utils/response');
const {
  EMAIL_VERIFICATION_SUBJECT,
  VERIFICATION_URL,
  BUYER_USER_TYPE,
  SELLER_USER_TYPE,
  CHANNEL_PARTNER_TYPE,
  OX_ADMIN_TYPE,
  BASE_URL,
  STORAGE_CONTAINER_NAME,
  PENDING,
  INACTIVE,
  APPROVED,
  DILIGENCE_EXPIRED_STATUS,
  ACTIVE,
  OUTCOMESX_SUB_DOMAIN,
  INVITED,
  SYSTEM_GENERATED,
} = require('../constant/constants');

const { verifyToken, generateToken, decodeToken } = require('../utils/jwt');
const ERROR_CODES = require('../constant/errorMessages');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');
const InvitationUtils = require('../utils/invitationUtils');
const {
  verifyExistingUser,
  verifyUserExistsInSystem,
  verifyExistingUserInvitation,
  verifyInvitedUser,
  verifyUserRole,
  handleInvitedUser,
  validateOrganisation,
  signupValidations,
  preparePasswordAndLink,
} = require('../utils/userUtils');
const OrganisationService = require('../service/organisation');
const WebPubSubManager = require('../common/webPubSubManager');
const OXAdminEmailUtils = require('../utils/oxAdminEmailUtils');

class UserController {
  static async buyerSignup(req, res, next) {
    try {
      const { name, organisationName, email, password } = req.body;
      const userExists = await UserService.getByIndex('email', email);
      const existingOrganisation = await OrganisationController.getByName(
        'title',
        organisationName
      );
      verifyExistingUserInvitation(userExists);
      verifyInvitedUser(userExists);
      validateOrganisation(userExists, organisationName);
      const invitedUser = await handleInvitedUser(userExists);
      let organisationId;
      let organisationStatus;
      let channelPartner;
      if (existingOrganisation?.length) {
        organisationId = existingOrganisation[0]?.id;
        organisationStatus = existingOrganisation[0].latest_status;
        channelPartner = existingOrganisation[0].channel_partner;
      } else {
        const orgId = uuidv4();
        const organisation =
          await OrganisationController.createOrganisationAndDefaultPortfolio(
            {
              organisation: {
                id: orgId,
                title: organisationName,
                latest_status: PENDING,
                type: BUYER_USER_TYPE,
                created_at: new Date(),
                onboarding_stage: 0,
                onboarding_status: PENDING,
                diligence_expired_notification_sent: false,
                is_deleted: false,
                channel_partner: {
                  id: '305744f2-b590-4f82-8a29-35b5f9354d8f',
                  name: 'avpn',
                  url: 'avpn',
                  email: 'avpn@outcomex.com',
                },
                status_history: [
                  {
                    status: PENDING,
                    updated_at: new Date(),
                    updated_by: {
                      id: null,
                      name: SYSTEM_GENERATED,
                      email: null,
                    },
                  },
                ],
              },
              user: {
                name,
                email,
              },
            },
            true
          );
        organisationId = organisation?.id;
        organisationStatus = organisation?.latest_status;
        channelPartner = organisation.channel_partner;
      }
      const hashedPassword = await bcrypt.hash(password, 10);

      const verificationUrl = await getSecretFromKeyVault(VERIFICATION_URL);
      const verificationToken = await generateToken(email);
      const verificationLink = `${verificationUrl}${verificationToken}`;

      await UserService.createUser({
        name,
        organisation: {
          id: organisationId,
          title: organisationName,
          is_deleted: false,
        },
        email,
        password: hashedPassword,
        type: BUYER_USER_TYPE,
        is_verified: false,
        status:
          organisationStatus === APPROVED ||
          organisationStatus === DILIGENCE_EXPIRED_STATUS
            ? ACTIVE
            : INACTIVE,
        role: BUYER_USER_TYPE,
        is_deleted: false,
        email_verification_token: verificationToken,
        created_at: new Date(),
        terms_accepted: false,
        channel_partner: channelPartner,
      });
      const { baseUrl, storageConName, domain, subDomain } =
        await UserController.prepareEmailParams();
      await OrganisationController.updateOrganisationStatus(
        organisationId,
        organisationStatus,
        existingOrganisation[0]?.status_history
      );
      EmailService.sendEmail(
        email,
        EMAIL_VERIFICATION_SUBJECT,
        verificationEmailTemplate({
          verificationLink,
          baseUrl,
          storageConName,
          domain,
          subDomain,
          name,
        })
      );
      if (invitedUser) {
        const url = req.get('origin') || req.get('host');
        await UserController.sendEmailToOXAdminForInvitationAcceptance(
          url,
          organisationName,
          email
        );
      }
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async sendEmailToOXAdminForInvitationAcceptance(
    url,
    organisationName,
    userEmail
  ) {
    const oxAdmins = await UserService.getOxAdmins();
    OXAdminEmailUtils.sendOxAdminOrganisationUserAdditionEmail(
      OXAdminEmailUtils.compileEmails(oxAdmins),
      url,
      organisationName,
      userEmail
    );
  }

  static async userSignup(req, res, next) {
    try {
      const { name, email, password: rawPassword } = req.body;
      const invitedUser = await UserService.getInvitedUserByParam(
        'email',
        email
      );
      verifyInvitedUser(invitedUser);
      verifyUserRole(invitedUser[0], OX_ADMIN_TYPE);
      await UserService.deleteUserByDocumentId(invitedUser[0].id);
      const userExists = await UserService.getByIndex('email', email);
      verifyExistingUser(userExists);
      const invitationRole = invitedUser[0].role;
      await UserService.userSignup(name, email, invitationRole, rawPassword);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static verifyExistingUser(userExists) {
    if (userExists?.length) {
      throw new CustomError(ERROR_CODES.USER_ALREADY_EXISTS);
    }
  }

  static async verifyBuyer(req, res, next) {
    try {
      const decoded = await verifyToken(req.headers.token);
      if (!decoded) {
        throw new CustomError(ERROR_CODES.AUTH_TOKEN_EXPIRED);
      }
      const userExists = await UserService.getByIndex('email', decoded?.data);
      if (!userExists?.length) {
        throw new CustomError(ERROR_CODES.USER_NOT_FOUND);
      }
      if (userExists && userExists[0]?.is_verified) {
        throw new CustomError(ERROR_CODES.ALREADY_VERIFIED);
      }
      if (decoded.exp) {
        const currentTimestamp = Math.floor(Date.now() / 1000);
        if (currentTimestamp > decoded.exp) {
          throw new CustomError(ERROR_CODES.AUTH_TOKEN_EXPIRED);
        }
      }
      const result = await UserService.updateUser(userExists[0]?.id, {
        ...userExists[0],
        is_verified: true,
        updated_at: new Date(),
      });
      delete result?.password;
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async processUserLogin(userExists, password) {
    if (userExists && !userExists[0]?.is_verified) {
      throw new CustomError(ERROR_CODES.NOT_VERIFIED);
    }
    if (userExists && userExists[0]?.is_deleted) {
      throw new CustomError(ERROR_CODES.USER_DELETED);
    }
    const match = await bcrypt.compare(password, userExists[0]?.password);
    if (!match) {
      throw new CustomError(ERROR_CODES.INVALID_CREDENTIALS);
    }
    const accessToken = await generateToken({ userId: userExists[0]?.id });
    await UserService.updateLastActive(userExists[0].id, new Date());

    const userPermissions = await UserService.getUserPermissions('key', 'role');
    const permissions = UserController.composeUserPermissions(
      userPermissions,
      userExists
    );
    UserController.deleteUnusedUserProps(userExists);
    if (userExists[0].role !== 'oxAdmin') {
      const userOrganisation = await OrganisationService.getByIndex(
        'id',
        userExists[0].organisation.id
      );
      UserController.appendOrganisationDataInUser(userExists, userOrganisation);
    }
    const clientToken = await WebPubSubManager.getClientToken(userExists[0].id);
    const result = {
      accessToken,
      user: userExists[0],
      permissions,
      socketUrl: clientToken.url,
    };
    return result;
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const userExists = await UserService.getByIndex('email', email);
      if (!userExists?.length || userExists[0]?.role !== BUYER_USER_TYPE) {
        throw new CustomError(ERROR_CODES.NOT_FOUND);
      }
      const result = await UserController.processUserLogin(
        userExists,
        password
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async userLogin(req, res, next) {
    try {
      const { email, password } = req.body;
      const userExists = await UserService.getByIndex('email', email);
      if (!userExists?.length || userExists[0]?.role !== OX_ADMIN_TYPE) {
        throw new CustomError(ERROR_CODES.NOT_FOUND);
      }
      const result = await UserController.processUserLogin(
        userExists,
        password
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static composeUserPermissions(userPermissions, userExists) {
    return userPermissions?.flatMap((permissionSet) => {
      if (permissionSet.key === 'role' && permissionSet.data) {
        const roleData = permissionSet.data.find(
          (dataItem) => dataItem.title === userExists[0]?.role
        );
        if (roleData && roleData.permissions) {
          return roleData.permissions.map((permission) => permission.title);
        }
      }
      return [];
    });
  }

  static deleteUnusedUserProps(userExists) {
    ['password', '_rid', '_self', '_etag', '_attachments', '_ts'].forEach(
      (prop) => delete userExists[0][prop]
    );
  }

  static appendOrganisationDataInUser(userExists, userOrganisation) {
    userExists[0].organisation = {
      ...userExists[0].organisation,
      onboarding_status: userOrganisation.onboarding_status,
      onboarding_stage: userOrganisation.onboarding_stage,
    };
  }

  static async forgetPassword(req, res, next) {
    try {
      const result = await UserController.forgetPasswordCommon(req, false);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async forgetPasswordAdmin(req, res, next) {
    try {
      const result = await UserController.forgetPasswordCommon(req, true);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async forgetPasswordCommon(req, isAdminInitiated) {
    const { baseUrl, storageConName, domain, subDomain } =
      await UserController.prepareEmailParams();
    const userData = await UserService.getByIndex('email', req.body.email);
    if (userData[0].status === INVITED) {
      throw new CustomError(ERROR_CODES.FORGOT_PASSWORD_VALIDATION);
    }
    verifyUserExistsInSystem(userData);
    const result = await UserService.forgetPassword(
      userData[0],
      baseUrl,
      storageConName,
      domain,
      userData[0].role === OX_ADMIN_TYPE ||
        userData[0].role === SELLER_USER_TYPE
        ? OUTCOMESX_SUB_DOMAIN
        : subDomain,
      isAdminInitiated
    );
    return result;
  }

  static async prepareEmailParams() {
    const baseUrl = await getSecretFromKeyVault(BASE_URL);
    const storageConName = await getSecretFromKeyVault(STORAGE_CONTAINER_NAME);
    const domain = null;
    const subDomain = 'avpn';
    return { baseUrl, storageConName, domain, subDomain };
  }

  static async resetPassword(req, res, next) {
    try {
      const result = await UserService.resetPassword(req.body);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async inviteUsers(req, res, next) {
    try {
      const { inviteeRole } = req.body;
      if (req.body?.organisation) {
        await OrganisationController.validateOrganisation(
          req.body.organisation.id
        );
      }
      switch (inviteeRole) {
        case SELLER_USER_TYPE:
        case OX_ADMIN_TYPE:
          await InvitationUtils.sendInviteToOxAdminAndSeller(req);
          break;
        case BUYER_USER_TYPE:
        case CHANNEL_PARTNER_TYPE:
          await InvitationUtils.sendInviteToCPAdminAndBuyer(req);
          break;
        default:
          break;
      }
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: true,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async updatePassword(req, res, next) {
    try {
      const user = await UserService.findUser({
        id: req?.headers?.loggedUser?.id,
      });
      const hashedPassword = await UserController.compareAndCreatePassword(
        req.body.oldPassword,
        user.password,
        req.body.newPassword
      );
      await UserService.updateByPatch(user.id, hashedPassword, 'password');
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async compareAndCreatePassword(
    oldPassword,
    passwordFromDb,
    newPassword
  ) {
    const match = await bcrypt.compare(oldPassword, passwordFromDb);
    if (!match) {
      throw new CustomError(ERROR_CODES.INVALID_CREDENTIALS);
    }
    return bcrypt.hash(newPassword, 10);
  }

  static async resendVerificationLink(req, res, next) {
    try {
      const decoded = decodeToken(req.headers.token);
      const baseUrl = await getSecretFromKeyVault(BASE_URL);
      const storageConName = await getSecretFromKeyVault(
        STORAGE_CONTAINER_NAME
      );
      // Extract URL from the request: 'https://avpn-d1.outcomesx.com';
      // const originalUrl = req.headers.origin;
      // const { subDomain, domain } = extractsubDomainAndDomain(originalUrl);
      const subDomain = 'avpn';
      const domain = null;
      if (!decoded) {
        throw new CustomError(ERROR_CODES.AUTH_TOKEN_INVALID);
      }
      const currentTimestamp = Math.floor(Date.now() / 1000);
      if (currentTimestamp > decoded.exp) {
        const userExists = await UserService.getByIndex('email', decoded?.data);
        if (!userExists?.length) {
          throw new CustomError(ERROR_CODES.USER_NOT_FOUND);
        }
        if (userExists?.length && !userExists[0]?.is_verified) {
          const verificationUrl = await getSecretFromKeyVault(VERIFICATION_URL);
          const verificationToken = generateToken(decoded?.data);
          const verificationLink = `${verificationUrl}${verificationToken}`;
          EmailService.sendEmail(
            decoded?.data,
            EMAIL_VERIFICATION_SUBJECT,
            verificationEmailTemplate(
              verificationLink,
              baseUrl,
              storageConName,
              domain,
              subDomain
            )
          );
        }
        throw new CustomError(ERROR_CODES.ALREADY_VERIFIED);
      }
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async getByIndex(parameter, value) {
    const result = await UserService.getByIndex(parameter, value);
    return result;
  }

  static async listOrganisationUsers(req, res, next) {
    try {
      const { organisationId } = req.body;
      const organisation =
        await OrganisationController.findOrganisationById(organisationId);
      if (organisation.type !== req.headers.loggedUser.role) {
        throw new CustomError(ERROR_CODES.UNAUTHORIZED);
      }
      const result = await UserService.listOrganisationUsers(
        organisationId,
        req.body?.pageSize,
        req.body?.continuationToken,
        req.headers.loggedUser.id
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async updateProfile(req, res, next) {
    try {
      const user = await UserService.findUser({
        id: req?.headers?.loggedUser?.id,
      });
      await UserController.checkEmailExists(user, req);
      user.name = req.body.name;
      user.email = req.body.email;
      user.terms_accepted = req.body.termsAccepted;
      const result = await UserService.updateUser(user.id, user);
      ['password', '_rid', '_self', '_etag', '_attachments', '_ts'].forEach(
        (prop) => delete result[prop]
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async checkEmailExists(user, req) {
    if (user.email !== req.body.email) {
      verifyExistingUser(await UserService.getByIndex('email', req.body.email));
    }
  }

  static async getAllUsersFiltersForAdmin(req, res, next) {
    try {
      const result = await UserService.getAllUsersFiltersForAdmin();
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async getAllUsersofAllOrganisationsForAdmin(req, res, next) {
    try {
      const result = await UserService.getAllUsersofAllOrganisationsForAdmin(
        req.body?.key,
        req.body?.pageSize,
        req.body?.continuationToken,
        req.body?.filters
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async getAllUsersofAllOrganisationsByType(req, res, next) {
    try {
      const result = await UserService.getAllUsersofAllOrganisationsByType(
        req.body.type,
        req.body?.pageSize,
        req.body?.continuationToken
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async listAllAdmins(req, res, next) {
    try {
      const result = await UserService.listAllAdmins();
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async softDeleteUser(req, res, next) {
    try {
      if (req.headers.loggedUser.id === req.query.userId) {
        throw new CustomError(ERROR_CODES.CANNOT_DELETE_LOGGEDIN_USER);
      }
      await UserService.softDeleteUser(req.query.userId);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: true,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async deleteBuyer(req, res, next) {
    try {
      if (req.headers.loggedUser.id === req.query.userId) {
        throw new CustomError(ERROR_CODES.CANNOT_DELETE_LOGGEDIN_USER);
      }
      await UserService.validateUserOrganisation(
        req.headers.loggedUser.organisation.id,
        req.query.userId
      );
      await UserService.softDeleteUser(req.query.userId);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: true,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async listAdmins(req, res, next) {
    try {
      const result = await UserService.listAdmins(
        req.body?.pageSize,
        req.body?.continuationToken,
        req.headers.loggedUser.id
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async sellerSignup(req, res, next) {
    try {
      const { name, organisationName, email, password } = req.body;
      const userExists = await UserService.getByIndex('email', email);
      const existingOrganisation = await OrganisationController.getByName(
        'title',
        organisationName
      );
      const isValid = await signupValidations(userExists, organisationName);
      const { link, hashedPassword, verificationToken } =
        await preparePasswordAndLink(password, email);
      const { organisationId, organisationStatus } =
        await UserController.handleOrganisationForSeller(
          existingOrganisation,
          organisationName,
          name,
          email
        );
      await UserController.prepareParamsAndCreateSeller(
        name,
        organisationId,
        organisationName,
        email,
        hashedPassword,
        organisationStatus,
        verificationToken
      );
      await OrganisationController.updateOrganisationStatus(
        organisationId,
        organisationStatus,
        existingOrganisation[0]?.status_history
      );
      await UserController.sendVerificationEmail(email, link, name);
      if (isValid) {
        const url = await OXAdminEmailUtils.fetchUrl();
        UserController.sendEmailToOXAdminForInvitationAcceptance(
          url,
          organisationName,
          email
        );
      }
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async handleOrganisationForSeller(
    existingOrganisation,
    organisationName,
    name,
    email
  ) {
    let organisationId;
    let organisationStatus;
    if (existingOrganisation?.length) {
      organisationId = existingOrganisation[0]?.id;
      organisationStatus = existingOrganisation[0].latest_status;
    } else {
      const orgId = uuidv4();
      const organisation =
        await OrganisationController.createSellerOrganisation({
          organisation: {
            id: orgId,
            title: organisationName,
            latest_status: PENDING,
            type: SELLER_USER_TYPE,
            created_at: new Date(),
            onboarding_stage: 0,
            onboarding_status: PENDING,
            diligence_expired_notification_sent: false,
            is_deleted: false,
            status_history: [
              {
                status: PENDING,
                updated_at: new Date(),
                updated_by: {
                  id: null,
                  name: SYSTEM_GENERATED,
                  email: null,
                },
              },
            ],
          },
          user: {
            name,
            email,
          },
        });
      organisationId = organisation?.id;
      organisationStatus = organisation?.latest_status;
    }
    return { organisationId, organisationStatus };
  }

  static async prepareParamsAndCreateSeller(
    name,
    organisationId,
    organisationName,
    email,
    hashedPassword,
    organisationStatus,
    verificationToken
  ) {
    await UserService.createUser({
      name,
      organisation: {
        id: organisationId,
        title: organisationName,
        is_deleted: false,
      },
      email,
      password: hashedPassword,
      type: SELLER_USER_TYPE,
      is_verified: false,
      status:
        organisationStatus === APPROVED ||
        organisationStatus === DILIGENCE_EXPIRED_STATUS
          ? ACTIVE
          : INACTIVE,
      role: SELLER_USER_TYPE,
      is_deleted: false,
      email_verification_token: verificationToken,
      created_at: new Date(),
      terms_accepted: false,
    });
  }

  static async sendVerificationEmail(email, link, name) {
    const { baseUrl, storageConName, domain } =
      await UserController.prepareEmailParams();
    EmailService.sendEmail(
      email,
      EMAIL_VERIFICATION_SUBJECT,
      verificationEmailTemplate({
        verificationLink: link,
        baseUrl,
        storageConName,
        name,
        domain,
        subDomain: OUTCOMESX_SUB_DOMAIN,
      })
    );
  }

  static async sellerLogin(req, res, next) {
    try {
      const { email, password } = req.body;
      const userExists = await UserService.getByIndex('email', email);
      if (!userExists?.length || userExists[0]?.role !== SELLER_USER_TYPE) {
        throw new CustomError(ERROR_CODES.NOT_FOUND);
      }
      const result = await UserController.processUserLogin(
        userExists,
        password
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async deleteSeller(req, res, next) {
    try {
      if (req.headers.loggedUser.id === req.query.userId) {
        throw new CustomError(ERROR_CODES.CANNOT_DELETE_LOGGEDIN_USER);
      }
      await UserService.validateUserOrganisation(
        req.headers.loggedUser.organisation.id,
        req.query.userId
      );
      await UserService.softDeleteUser(req.query.userId);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: true,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async getOrganisationUsers(req, res, next) {
    try {
      const { organisationId } = req.body;
      const result =
        await UserService.retrieveOrganizationUsers(organisationId);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }
}

module.exports = UserController;
