const containers = require('../constant/containers');
const { initializeDatabase } = require('../common/cosmos');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');

class ChannelPartnerDal {
  static async getChannelPartnerContainer() {
    const db = await initializeDatabase();
    const channelPartnerContainer = db.container(containers.CHANNEL_PARTNER);
    return channelPartnerContainer;
  }

  static async getChannelPartnerByFilter(filters) {
    const channelPartnerContainer =
      await ChannelPartnerDal.getChannelPartnerContainer();
    const querySpec = {
      query: `SELECT * FROM c WHERE 
                    (@id = '' OR c.id = @id) AND 
                    (@name = '' OR c.name = @name) AND 
                    (@email = '' OR c.email = @email) AND 
                    (@url = '' OR c.url = @url)`,
      parameters: [
        { name: '@id', value: filters.id || '' },
        { name: '@name', value: filters.name || '' },
        { name: '@email', value: filters.email || '' },
        { name: '@url', value: filters.url || '' },
      ],
    };
    const { resources } = await channelPartnerContainer.items
      .query(querySpec)
      .fetchAll();
    return resources[0];
  }

  static async update(documentId, updatedDocument) {
    const channelPartnerContainer =
      await ChannelPartnerDal.getChannelPartnerContainer();
    const { resource: replacedDocument } = await channelPartnerContainer
      .item(documentId)
      .replace(updatedDocument);
    return replacedDocument;
  }

  static async updateByPatch(documentId, updatedDocument, keyToUpdate) {
    const channelPartnerContainer =
      await ChannelPartnerDal.getChannelPartnerContainer();
    const updateOperations = [
      {
        op: 'set',
        path: `/${keyToUpdate}`,
        value: updatedDocument,
      },
    ];
    const { resource: updatedDoc } = await channelPartnerContainer
      .item(documentId, documentId)
      .patch(updateOperations);
    return updatedDoc;
  }

  static async listChannelPartnerPreferences(url) {
    const channelPartnerContainer =
      await ChannelPartnerDal.getChannelPartnerContainer();
    const querySpec = {
      query: `SELECT c.preferred_location, c.impact_area_info, c.beneficiary_info FROM c WHERE c.url = @key`,
      parameters: [{ name: '@key', value: url }],
    };
    const { resources } = await channelPartnerContainer.items
      .query(querySpec)
      .fetchAll();
    return resources;
  }

  static async getAllChannelPartners() {
    try {
      const channelPartnerContainer =
        await ChannelPartnerDal.getChannelPartnerContainer();
      const { resources: channelPartnerDocument } =
        await channelPartnerContainer.items
          .query('SELECT c.name FROM c')
          .fetchAll();
      return channelPartnerDocument;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getByIndex(parameter, value) {
    try {
      const channelPartnerContainer =
        await ChannelPartnerDal.getChannelPartnerContainer();
      const querySpec = {
        query: `SELECT * FROM c WHERE c.${parameter} = @key`,
        parameters: [{ name: '@key', value }],
      };
      const { resources } = await channelPartnerContainer.items
        .query(querySpec)
        .fetchAll();
      return resources;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }
}

module.exports = ChannelPartnerDal;
