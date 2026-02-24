/* eslint-disable consistent-return */
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const OrganisationService = require('../service/organisation');
const BuyerOrganisationProgramService = require('../service/buyerOrganisationProgram');
const { responseHandler } = require('../utils/response');
const SUCCESS_CODES = require('../constant/successMessage');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const PortfolioController = require('./portfolio');
const DefaultDataController = require('./defaultData');
const ProgramController = require('./program');
const UserService = require('../service/user');
const ChannelPartnerService = require('../service/channelPartner');
const {
  SELLER_USER_TYPE,
  BUYER_USER_TYPE,
  PENDING,
  INVITED,
  INITIATED,
  SYSTEM_GENERATED,
  APPROVED,
  DILIGENCE_EXPIRED_STATUS,
  COUNTRIES_KEY,
  ENTITY_TYPE_DATA_KEY,
} = require('../constant/constants');
const { verifyExistingUser, handleBuyerStatus } = require('../utils/userUtils');
const InvitationUtils = require('../utils/invitationUtils');
const { TaskService } = require('./index');
const { TaskController } = require('./index');
const PortfolioService = require('../service/portfolio');
const OrderService = require('../service/order');
const { DefaultDataUtils } = require('../utils/defaultDataUtils');
const ProducerEmailUtils = require('../utils/producerEmailUtils');
const OXAdminEmailUtils = require('../utils/oxAdminEmailUtils');

class OrganisationController {
  static async createNewOrganisation(req, res, next) {
    try {
      const { organisationName, channelPartnerName, email } = req.body;
      const userExists = await UserService.getByIndex('email', email);
      verifyExistingUser(userExists);
      const organisationExists = await OrganisationService.getByName(
        'title',
        organisationName
      );
      OrganisationController.verifyOrganisationPreExistence(organisationExists);
      const isBuyer = req.body.organisationType === 'buyer';
      let channelPartnerData = '';
      if (isBuyer) {
        channelPartnerData =
          await ChannelPartnerService.getChannelPartnerByParam(
            'name',
            channelPartnerName
          );
        OrganisationController.verifyChannelPartnerExists(channelPartnerData);
      }
      const organisation =
        await OrganisationController.createOrganisationAndDefaultPortfolio(
          OrganisationController.prepareOrganisationData(
            organisationName,
            channelPartnerData,
            email,
            isBuyer
          ),
          isBuyer
        );
      const prepareUserInvitedUser = OrganisationController.prepareInvitedUser(
        req,
        email,
        organisationName,
        organisation.id,
        channelPartnerData,
        isBuyer
      );
      await UserService.createUser(prepareUserInvitedUser);
      const url = req.get('origin') || req.get('host');
      if (isBuyer) {
        InvitationUtils.sendBuyerOrgOnboardingEmail(email, req);
      } else {
        ProducerEmailUtils.sendProducerOrgOnboardingEmail(email, req);
      }
      await OrganisationController.NotifyOxAdmin(url, organisationName);
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: true,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
  }

  static async NotifyOxAdmin(url, organisationName) {
    const oxAdmins = await UserService.getOxAdmins();
    OXAdminEmailUtils.sendOxAdminOrganisationSetupEmail(
      OXAdminEmailUtils.compileEmails(oxAdmins),
      url,
      organisationName
    );
  }

  static verifyOrganisationPreExistence(organisationExists) {
    if (organisationExists && organisationExists?.length) {
      throw new CustomError(ERROR_CODES.ORGANISATION_ALREADY_EXISTS);
    }
  }

  static verifyChannelPartnerExists(channelPartnerExists) {
    if (channelPartnerExists && channelPartnerExists.length === 0) {
      throw new CustomError(ERROR_CODES.CHANNEL_PARTNER_NOT_FOUND);
    }
  }

  static prepareOrganisationData(
    organisationName,
    channelPartnerParam,
    email,
    isBuyer
  ) {
    return {
      organisation: {
        title: organisationName,
        type: isBuyer ? BUYER_USER_TYPE : SELLER_USER_TYPE,
        created_at: new Date(),
        onboarding_stage: 0,
        onboarding_status: PENDING,
        diligence_expired_notification_sent: false,
        channel_partner: isBuyer
          ? OrganisationController.prepareChannelPartner(channelPartnerParam)
          : '',
        is_deleted: false,
        latest_status: INITIATED,
        status_history: [
          {
            status: INITIATED,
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
        email,
      },
    };
  }

  static prepareChannelPartner(channelPartnerExists) {
    return {
      id: channelPartnerExists[0]?.id,
      name: channelPartnerExists[0]?.name,
      url: channelPartnerExists[0]?.url,
      email: channelPartnerExists[0]?.email,
    };
  }

  static prepareInvitedUser(
    req,
    email,
    organisationName,
    organisationId,
    channelPartnerParam,
    isBuyer
  ) {
    const { id, role } = req.headers?.loggedUser;

    return {
      invited_by: {
        id,
        role,
      },
      role: isBuyer ? BUYER_USER_TYPE : SELLER_USER_TYPE,
      type: isBuyer ? BUYER_USER_TYPE : SELLER_USER_TYPE,
      email,
      organisation: {
        id: organisationId,
        title: organisationName,
        is_deleted: false,
      },
      created_at: new Date(),
      is_verified: false,
      status: INVITED,
      is_deleted: false,
      channel_partner: isBuyer
        ? OrganisationController.prepareChannelPartner(channelPartnerParam)
        : '',
    };
  }

  static async createOrganisationAndDefaultPortfolio(params, isBuyer) {
    try {
      const organisation = await OrganisationService.createOrganisation(params);
      if (isBuyer) {
        await PortfolioController.createDefaultPortfolio({
          organisation: {
            id: organisation.id,
            title: organisation.title,
            is_deleted: organisation.is_deleted,
          },
          user: params.user,
        });
      }
      return organisation;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByIndex(parameter, value) {
    try {
      const result = await OrganisationService.getByIndex(parameter, value);
      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByName(parameter, value) {
    try {
      const result = await OrganisationService.getByName(parameter, value);
      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async saveOrganisationInfo(req, res, next) {
    try {
      await OrganisationController.findOrganisationById(
        req.body.organisationId
      );
      const location = {
        country: req.body.country,
      };
      const defaultData =
        await DefaultDataController.getCountriesAndEntityTypes();

      DefaultDataUtils.checkCountryExists(
        DefaultDataUtils.getDataByKey(defaultData, COUNTRIES_KEY),
        req.body.country
      );
      DefaultDataUtils.checkEntityTypeDataExists(
        DefaultDataUtils.getDataByKey(defaultData, ENTITY_TYPE_DATA_KEY),
        req.body.entity_type_data.entity_type,
        req.body.entity_type_data.entity_value
      );
      await OrganisationService.saveOrganisationInfo(
        req.body.organisationId,
        req.body.entity_type_data,
        location
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateOrganisation(req, res, next) {
    try {
      const { organisationId, entityTypeData, country } = req.body;
      await OrganisationService.updateOrganisation({
        organisationId,
        entityTypeData,
        location: {
          country,
        },
      });
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: true,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
  }

  static async findOrganisationById(organisationId) {
    const result = await OrganisationService.getByIndex('id', organisationId);
    return result;
  }

  static async getOrganisation(req, res) {
    const { organisationId } = req.query;
    const result = await OrganisationService.getByIndex('id', organisationId);
    if (result.type === SELLER_USER_TYPE) {
      const orgPrograms =
        await ProgramController.getOrganisationPrograms(organisationId);
      const uniqueLocations = new Set();
      const programLocations = orgPrograms
        .flatMap((program) => {
          if (!uniqueLocations.has(program.location.country)) {
            uniqueLocations.add(program.location.country);
            return program.location;
          }
          return null;
        })
        .filter((location) => location !== null);
      result.programLocations = programLocations;
    }

    return responseHandler({
      response: res,
      ...SUCCESS_CODES.DEFAULT,
      result,
      isSuccess: true,
    });
  }

  static async getCountriesAndEntityTypes(req, res, next) {
    try {
      const result = await DefaultDataController.getCountriesAndEntityTypes();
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

  static async renewOrgDiligence(req, res, next) {
    try {
      const organisation = await OrganisationController.findOrganisationById(
        req.body.organisationId
      );
      const { organisationId } = req.body;
      const statusUpdatedBy = {
        id: req.headers.loggedUser.id,
        name: req.headers.loggedUser.name,
        email: req.headers.loggedUser.email,
      };
      if (
        ![APPROVED, DILIGENCE_EXPIRED_STATUS].includes(
          organisation.latest_status
        )
      ) {
        throw new CustomError(ERROR_CODES.DILIGENCE_EXPIRATION_VALIDATION);
      }

      await OrganisationService.renewOrgDiligence({
        organisationId,
        statusUpdatedBy,
      });
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async getAllApprovedOrganisations(req, res, next) {
    try {
      const result = await OrganisationService.getAllApprovedOrganisations();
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

  static async getOrganisationsSummary(req, res, next) {
    try {
      const result = await OrganisationService.getAllOrganisationsAndSummary(
        req.body.organisationType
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

  static async getFiltersForAllOrganisations(req, res, next) {
    try {
      const result =
        await OrganisationService.getFiltersForAllOrganisationsData(
          req.body.organisationType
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

  static async searchOrFilterOrListAllOrganisationsForAdmin(req, res, next) {
    try {
      const result = await OrganisationService.getAllOrganisationsData(
        req.body.key,
        req.body.organisationType,
        req.body.filters,
        req.body.continuationToken,
        req.body.pageSize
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

  static async getOrganisationAndAssociatedUsers(req, res, next) {
    try {
      const organisation = await OrganisationService.getByIndex(
        'id',
        req.body.organisationId
      );
      const users = await UserService.listOrganisationUsers(
        req.body.organisationId,
        req.body?.pageSize,
        req.body?.continuationToken,
        req.headers.loggedUser.id
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: { organisation, users },
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async deleteOrgAndUsers(req, res, next) {
    try {
      await OrganisationService.softDeleteOrganisation(req.body.organisationId);

      const associatedBuyerOrganisation =
        await BuyerOrganisationProgramService.getBuyerPrograms(
          req.body.organisationId
        );
      if (
        associatedBuyerOrganisation &&
        associatedBuyerOrganisation.length > 0
      ) {
        await BuyerOrganisationProgramService.softDeleteOrganisation(
          associatedBuyerOrganisation[0].id
        );
      }

      const associatedPortfolios = await PortfolioService.listBuyerPortfolio(
        req.body.organisationId
      );

      if (associatedPortfolios && associatedPortfolios.length > 0) {
        const deletePortfolioPromises = associatedPortfolios.map((portfolio) =>
          PortfolioService.softDeleteOrganisation(portfolio.id)
        );
        await Promise.all(deletePortfolioPromises);
      }

      const associatedTasks = await TaskService.listAllTasksByOrganisationId(
        req.body.organisationId
      );

      if (associatedTasks) {
        const deleteTaskPromises = associatedTasks.map((task) =>
          TaskService.softDeleteOrganisation(task.id)
        );
        await Promise.all(deleteTaskPromises);
      }

      const associatedOrders = await OrderService.listAllOrdersByOrganisationId(
        req.body.organisationId
      );
      if (associatedOrders && associatedOrders.length > 0) {
        await Promise.all(
          associatedOrders.map(async (order) => {
            await OrderService.softDeleteOrganisation(order.id);
            return true;
          })
        );
      }

      const users = await UserService.retrieveOrganizationUsers(
        req.body.organisationId
      );
      const deleteUserPromises = users?.map((user) =>
        UserService.softDeleteUser(user.id)
      );
      await Promise.all(deleteUserPromises);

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

  static async updateOrgStatus(req, res, next) {
    try {
      const org = await OrganisationService.getByIndex('id', req.body.id);
      const task = await TaskService.getTaskByOrgTitle(org.title);
      if (!task || !task.id) {
        throw new CustomError(ERROR_CODES.TASK_NOT_FOUND);
      }
      req.body.id = task.id;
      req.body.loggedUser = {
        id: req.headers.loggedUser.id,
        name: req.headers.loggedUser.name,
        email: req.headers.loggedUser.email,
      };
      const result = await TaskController.updateTaskLogic(req.body, req);
      const updateStatusHistoryParams = {
        status: req.body.status,
        updated_at: new Date(),
        updated_by: {
          id: req.headers.loggedUser.id,
          name: req.headers.loggedUser.name,
          email: req.headers.loggedUser.email,
        },
      };
      await OrganisationController.handleStatusHistory(
        org,
        updateStatusHistoryParams
      );
      handleBuyerStatus(req.body.status, task.organisation.id);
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

  static async handleStatusHistory(org, updateStatusHistoryParams) {
    if (org?.status_history) {
      await OrganisationService.updateByPatch(
        org.id,
        [...org?.status_history, updateStatusHistoryParams],
        'status_history'
      );
    } else {
      await OrganisationService.updateByPatch(
        org.id,
        [updateStatusHistoryParams],
        'status_history'
      );
    }
  }

  static async validateOrganisation(id) {
    await OrganisationService.getByIndex('id', id);
    return true;
  }

  static async updateOrganisationStatus(
    organisationId,
    organisationStatus,
    statusHistory
  ) {
    const loggedUser = {
      id: null,
      name: SYSTEM_GENERATED,
      email: null,
    };
    if (organisationStatus === INITIATED) {
      await OrganisationService.updateSellerOrganisationStatusAndHistory({
        status: PENDING,
        organisationId,
        loggedUser,
        status_history: [
          ...statusHistory,
          {
            status: PENDING,
            updated_at: new Date(),
            updated_by: loggedUser,
          },
        ],
      });
    }
    return true;
  }

  static async createSellerOrganisation(params) {
    try {
      return OrganisationService.createOrganisation(params);
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async updateSellerOrganisation(req, res, next) {
    try {
      await OrganisationService.updateSellerOrganisation(
        req.headers.loggedUser.organisation.id,
        req.body
      );
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: true,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateSellerOrganisationLogo(req, res, next) {
    try {
      const org = await OrganisationService.getByIndex('id', req.body.orgId);
      if (
        org.type === BUYER_USER_TYPE ||
        org.id !== req.headers.loggedUser.organisation.id
      ) {
        throw new CustomError(ERROR_CODES.INVALID_ORG);
      }
      const { file } = req;
      if (!file) {
        throw new CustomError(ERROR_CODES.NO_FILE_FOUND);
      }
      OrganisationController.uploadAndSaveFile({
        orgId: org.id,
        file,
      });
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: true,
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
  }

  static async uploadAndSaveFile(params) {
    const { containerClient } = await ProgramController.loadConfig();
    const { orgId, file } = params;
    const extension = path.extname(file.originalname);
    ProgramController.checkExtension(extension);

    const filePath = file.path;
    const blobName = uuidv4() + extension;

    const fileSize = file.size;
    ProgramController.checkSize(fileSize, extension);

    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    const fileStream = fs.createReadStream(filePath);
    const uploadOptions = {
      blobHTTPHeaders: { blobContentType: file.mimetype },
    };
    await blockBlobClient.uploadStream(
      fileStream,
      undefined,
      undefined,
      uploadOptions
    );
    const uploadedUrl = blockBlobClient.url;

    await OrganisationService.updateById(orgId, [
      {
        op: 'set',
        path: `/logo`,
        value: uploadedUrl,
      },
    ]);
  }
}

module.exports = OrganisationController;
