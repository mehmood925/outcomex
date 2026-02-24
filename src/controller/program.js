const {
  BlobServiceClient,
  StorageSharedKeyCredential,
} = require('@azure/storage-blob');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const ProgramService = require('../service/program');
const { responseHandler } = require('../utils/response');
const SUCCESS_CODES = require('../constant/successMessage');
const ChannelPartnerController = require('./channelPartner');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const OrganisationService = require('../service/organisation');
const {
  SELLER_USER_TYPE,
  BUYER_USER_TYPE,
  DEACTIVATED,
  DELISTED,
} = require('../constant/constants');
const BuyerrganisationProgramService = require('../service/buyerOrganisationProgram');
const ProducerEmailUtils = require('../utils/producerEmailUtils');
const OrderService = require('../service/order');
const {
  STORAGE_ACCOUNT_KEY,
  STORAGE_ACCOUNT_NAME,
  STORAGE_CONTAINER_NAME,
} = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

const mimeToExtension = {
  // Image formats
  'image/jpeg': '.jpg',
  'image/pjpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/bmp': '.bmp',
  'image/webp': '.webp',
  'image/tiff': '.tiff',
  'image/x-icon': '.ico',
  'image/svg+xml': '.svg',
  'image/heif': '.heif',
  'image/heic': '.heic',
  'image/avif': '.avif',
  // PDF
  'application/pdf': '.pdf',
  // Video
  'video/mp4': '.mp4',
  'video/mpeg': '.mpeg',
  'video/ogg': '.ogv',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 10 MB
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB

class ProgramController {
  static async getAllProgramsFilters(req, res, next) {
    try {
      const result = await ProgramService.getAllProgramsFilters();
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

  static async searchOrFilterOrListAllProgramsAdmin(req, res, next) {
    try {
      const { result } =
        await ProgramService.searchOrFilterOrGetAllProgramsAdmin(
          req.body?.key,
          req.body?.pageSize,
          req.body?.pageNumber,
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

  static async listAllSimilarProgramsSeller(req, res, next) {
    try {
      const result = await ProgramService.allSimilarProgramsSeller(
        req.body?.pageSize,
        req.body?.continuationToken,
        req.headers.loggedUser.organisation.id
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

  static async searchOrFilterOrListAllProgramsOutcomes(req, res, next) {
    try {
      const result = await ProgramService.searchOrFilterOrGetAllOutcomesSeller(
        req.body?.key,
        req.body?.pageSize,
        req.body?.continuationToken,
        req.body?.filters,
        req.headers.loggedUser.organisation.id
      );
      const programIds = result.programs?.map((program) => program.id);
      if (programIds?.length > 0) {
        const latestOrderDates = await OrderService.getLastPurchaseDate(
          req.headers.loggedUser.organisation.id,
          programIds
        );
        result.programs.forEach((program) => {
          program.lastPurchaseDate = latestOrderDates[program.id];
        });
      }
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

  static async searchOrFilterOrListAllProgramsSeller(req, res, next) {
    try {
      const result = await ProgramService.searchOrFilterOrGetAllProgramsSeller(
        req.body?.key,
        req.body?.pageSize,
        req.body?.continuationToken,
        req.body?.filters,
        req.headers.loggedUser.organisation.id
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

  static async listAllProgramList(req, res, next) {
    try {
      const url = 'avpn.outcomex.com';
      const { body } = req;
      const cpPreferences = await ChannelPartnerController.getCPPreferences({
        url,
      });
      const result = await ProgramService.getAllPrograms(
        cpPreferences,
        body?.pageSize,
        body?.continuationToken,
        body?.filters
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

  static async listAllPreferredProgramList(req, res, next) {
    try {
      const organisationPreferences =
        await OrganisationService.getVerifiedOrganisation(
          'id',
          req.headers.loggedUser.organisation.id
        );
      const { body } = req;
      const result = await ProgramService.getAllPreferredPrograms(
        organisationPreferences,
        body?.pageSize,
        body?.continuationToken,
        body?.filters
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

  static async searchPrograms(req, res, next) {
    try {
      const url = 'avpn.outcomex.com';
      const { body } = req;
      const cpPreferences = await ChannelPartnerController.getCPPreferences({
        url,
      });
      const result = await ProgramService.searchAllPrograms(
        cpPreferences,
        body?.pageSize,
        body?.continuationToken,
        req.query.key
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

  static async getSingleProgram(req, res, next) {
    try {
      const result = await ProgramService.getSingleProgram({
        id: req.query.programId,
        role: req.headers.loggedUser.role,
      });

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

  static async filtersForAllOutcomesSeller(req, res, next) {
    try {
      const result = await ProgramService.filtersForAllOutcomesSeller(
        req.headers.loggedUser.organisation.id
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

  static async filtersForAllProgramsSeller(req, res, next) {
    try {
      const result = await ProgramService.filtersForAllProgramsSeller(
        req.headers.loggedUser.organisation.id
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

  static async filtersForAllPrograms(req, res, next) {
    try {
      const url = 'avpn.outcomex.com';
      const { body } = req;
      const cpPreferences = await ChannelPartnerController.getCPPreferences({
        url,
      });
      const result = await ProgramService.filtersForAllPrograms(
        cpPreferences,
        body?.filters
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

  static async listOrganisationPrograms(req, res, next) {
    try {
      const result = await ProgramService.listOrganisationPrograms({
        id: req.query.organisationId,
        token: req.query.continuationToken,
        pageSize: req.query.pageSize,
        role: req.headers.loggedUser.role,
      });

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

  static async validateProgramIds(programIds) {
    const result = await ProgramService.validateProgramIds(programIds);
    return result;
  }

  static async getPrograms(programIds) {
    const programPromises = programIds.map((programId) =>
      ProgramService.getSingleProgram({ id: programId })
    );
    const programs = await Promise.all(programPromises);

    return programs.map((program) => program.items);
  }

  static async getOrganisationPrograms(orgId) {
    try {
      const result = await ProgramService.getOrganisationPrograms(orgId);
      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async updateProgramStatus(req, res, next) {
    try {
      const program = await ProgramService.getByIndex('id', req.body.programId);
      const result = await ProgramService.updateById(program.id, [
        {
          op: 'set',
          path: `/status`,
          value: req.body.status,
        },
      ]);
      ProgramController.sendOutcomeStatusEmail(req, program);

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

  static sendOutcomeStatusEmail(req, program) {
    const { status } = req.body.status;
    const producerEmail = program.producer?.email;

    if ((status === DEACTIVATED || status === DELISTED) && producerEmail) {
      ProducerEmailUtils.sendProducerOutcomesDelistAndFrozenEmail(
        producerEmail,
        req,
        program.id
      );
    }
  }

  static async listOutcomesToTransfer(req, res, next) {
    try {
      const { sellerOrgId } = req.body;
      const sellerOrg = await OrganisationService.getByIndex('id', sellerOrgId);
      if (sellerOrg.type !== SELLER_USER_TYPE) {
        throw new CustomError(ERROR_CODES.INVALID_SELLER_ORG);
      }
      const result = await ProgramController.processListOutcomesToTransfer(
        req.body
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

  static async processListOutcomesToTransfer(params) {
    const { buyerOrgId, sellerOrgId, pageSize, continuationToken } = params;
    if (buyerOrgId) {
      const buyerOrg = await OrganisationService.getByIndex('id', buyerOrgId);
      if (buyerOrg.type !== BUYER_USER_TYPE) {
        throw new CustomError(ERROR_CODES.INVALID_BUYER_ORG);
      }
      const bop =
        await BuyerrganisationProgramService.listBuyerPurchasedOutcomes({
          continuationToken,
          pageSize,
          buyerOrgId,
          sellerOrgId,
        });
      let programIds;
      if (bop.items.length > 0) {
        programIds = bop.items[0].program.map((outcome) => {
          if (outcome.producer_organisation.id === sellerOrgId)
            return outcome.id;
          return true;
        });
        programIds = programIds.filter((item) => item !== true);
      } else {
        programIds = [];
      }
      const outcomes = await ProgramService.listMatchingAndUnassociatedOutcomes(
        {
          token: continuationToken,
          pageSize,
          programIds,
        }
      );
      if (outcomes.items.length > 0) {
        outcomes.items = outcomes.items.map((outcome) => ({
          programId: outcome.id,
          programName: outcome.title,
          orgName: outcome.organisation?.title || '-',
          outcomesOwned:
            (
              bop?.items[0]?.program?.find((item) => item.id === outcome.id) ||
              {}
            ).total_outcome ?? 0,
          pricePerOutcome: outcome.benchmark?.program_cpo,
          assigned: outcome.organisation?.title ? 'Assigned' : 'Not Assigned',
        }));
        return outcomes;
      }
      return { items: [] };
    }
    const result = await ProgramService.listSellerOrgOutcomes({
      continuationToken,
      pageSize,
      sellerOrgId,
    });
    result.items = result.items.map((outcome) => ({
      programId: outcome.id,
      programName: outcome.title,
      orgName: outcome.organisation?.title || '-',
      outcomesOwned: outcome?.available_units || 0,
      pricePerOutcome: outcome?.benchmark?.program_cpo || 0,
      assigned: outcome.organisation?.title ? 'Assigned' : 'Not Assigned',
    }));
    return result;
  }

  static async viewProducerDetailsForSellerOutcomeManagement(req, res, next) {
    try {
      const outcome = await ProgramService.getByIndex('id', req.body.outcomeId);
      const producer =
        await OrganisationService.viewProducerDetailsForSellerOutcomeManagement(
          {
            orgId: outcome.organisation.id,
          }
        );
      const outcomes = await ProgramService.getOrganisationPrograms(
        outcome.organisation.id
      );
      const programs = [];
      outcomes.map((outcomeIterator) => {
        programs.push({
          id: outcomeIterator.id,
          title: outcomeIterator.title,
          outcomeTypes:
            outcomeIterator.primary_outcome_info?.primary_outcome_info,
          outcomesAvailable: outcomeIterator.available_units,
          programClassification:
            outcomeIterator.eligibility_type_info?.program_classification,
          beneficiaryType: outcomeIterator.beneficiary_type,
          country: outcomeIterator.location,
        });
        return true;
      });
      producer[0].programs = programs;
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: producer[0],
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }

  static async assignOutcomeToSellerOrg(req, res, next) {
    try {
      await Promise.all(
        req.body.outcomes.map(async (id) => {
          const outcome = await ProgramService.getWholeByIndex('id', id);
          if (outcome?.organisation?.id) {
            throw new CustomError(
              ERROR_CODES.CANNOT_ASSIGN_OUTCOME(outcome.title)
            );
          }
        })
      );
      const sellerOrg = await OrganisationService.getByIndex(
        'id',
        req.body.sellerOrgId
      );
      if (sellerOrg.type === BUYER_USER_TYPE) {
        throw new CustomError(ERROR_CODES.CANNOT_ASSIGN_OUTCOME_TO_BUYER);
      }
      await Promise.all(
        req.body.outcomes.map(async (id) => {
          await ProgramService.assignOutcomeToSeller({
            outcomeId: id,
            sellerOrg: {
              id: sellerOrg.id,
              title: sellerOrg.title,
              description: sellerOrg.description,
              is_deleted: sellerOrg.is_deleted,
            },
          });
        })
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
    return null;
  }

  static async uploadFile(req, res, next) {
    try {
      const outcome = await ProgramService.getByIndex('id', req.body.outcomeId);
      const { file } = req;
      if (!file) {
        throw new CustomError(ERROR_CODES.NO_FILE_FOUND);
      }
      ProgramController.uploadAndSaveFile({
        outcome,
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
    return null;
  }

  static async uploadAndSaveFile(params) {
    const { containerClient } = await ProgramController.loadConfig();
    const { outcome, file } = params;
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

    await ProgramController.addMediaToProgram(outcome, uploadedUrl);
  }

  static async uploadUrl(req, res, next) {
    try {
      const outcome = await ProgramService.getByIndex('id', req.body.outcomeId);
      const fileUrl = req.body.url;
      if (!fileUrl) {
        throw new CustomError(ERROR_CODES.NO_URL_FOUND);
      }
      ProgramController.fetchAndUploadUrl({
        fileUrl,
        outcome,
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
    return null;
  }

  static async fetchAndUploadUrl(params) {
    const { fileUrl, outcome } = params;
    const { containerClient } = await ProgramController.loadConfig();

    const response = await axios.get(fileUrl, {
      responseType: 'arraybuffer',
    });

    const contentType = response.headers['content-type'];
    const extension = mimeToExtension[contentType] || '';
    ProgramController.checkExtension(extension);

    const imageData = response.data;
    const blobName = uuidv4() + extension;

    const contentLength = response.headers['content-length'];
    const fileSize = contentLength
      ? parseInt(contentLength, 10)
      : Buffer.byteLength(imageData);

    ProgramController.checkSize(fileSize, extension);

    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    await blockBlobClient.upload(imageData, imageData.length);
    const uploadedUrl = blockBlobClient.url;

    await ProgramController.addMediaToProgram(outcome, uploadedUrl);
  }

  static checkExtension(extension) {
    if (!extension) {
      throw new CustomError(ERROR_CODES.EXTENSION_NOT_SUPPORTED);
    }
    if (
      ![
        '.jpg',
        '.png',
        '.gif',
        '.bmp',
        '.webp',
        '.tiff',
        '.ico',
        '.svg',
        '.heif',
        '.heic',
        '.avif',
        '.mp4',
        '.pdf',
        '.mpeg',
        '.ogv',
        '.webm',
        '.mov',
      ].includes(extension)
    ) {
      throw new CustomError(ERROR_CODES.EXTENSION_NOT_SUPPORTED);
    }
  }

  static checkSize(fileSize, extension) {
    let size = MAX_IMAGE_SIZE;
    if (['.mp4', '.mpeg', '.ogv', '.webm', '.mov'].includes(extension)) {
      size = MAX_VIDEO_SIZE;
    }
    if (fileSize > size) {
      throw new CustomError(ERROR_CODES.FILE_EXCEEDS_SIZE_LIMIT);
    }
  }

  static async addMediaToProgram(outcome, uploadedUrl) {
    outcome.gallery.push(uploadedUrl);
    await ProgramService.updateById(outcome.id, [
      {
        op: 'set',
        path: `/gallery`,
        value: outcome.gallery,
      },
    ]);
  }

  static async loadConfig() {
    const accountName = await getSecretFromKeyVault(STORAGE_ACCOUNT_NAME);
    const azureBlobConnectionString =
      await getSecretFromKeyVault(STORAGE_ACCOUNT_KEY);
    const containerName = await getSecretFromKeyVault(STORAGE_CONTAINER_NAME);
    const sharedKeyCredential = new StorageSharedKeyCredential(
      accountName,
      azureBlobConnectionString
    );
    const blobServiceClient = new BlobServiceClient(
      `https://${accountName}.blob.core.windows.net`,
      sharedKeyCredential
    );
    const containerClient = blobServiceClient.getContainerClient(containerName);
    return {
      containerClient,
    };
  }

  static async getMyOutcomeManagementStats(req, res, next) {
    try {
      const result = await ProgramService.getSellerAllOutcomes(
        req.headers.loggedUser.organisation.id
      );
      let totalNoOfOutcomesSold = 0;
      let totalValueOfOutcomes = 0;
      const totalNumberOfProgramsListed = result.length;
      let totalNumberOfExpierdPrograms = 0;
      result.forEach((outcome) => {
        const currentDate = new Date(Date.now());
        if (
          new Date(outcome.expiration_date).getTime() < currentDate.getTime()
        ) {
          totalNumberOfExpierdPrograms += 1;
        }
        totalNoOfOutcomesSold += outcome.outcomeAchieved;
        totalValueOfOutcomes += outcome.outcomeAchieved * outcome.ppo;
      });
      return responseHandler({
        response: res,
        ...SUCCESS_CODES.DEFAULT,
        result: {
          totalNumberOfProgramsListed,
          totalNumberOfExpierdPrograms,
          totalNoOfOutcomesSold,
          totalValueOfOutcomes,
        },
        isSuccess: true,
      });
    } catch (error) {
      next(error);
    }
    return null;
  }
}

module.exports = ProgramController;
