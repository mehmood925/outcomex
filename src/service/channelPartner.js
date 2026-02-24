const ChannelPartnerDal = require('../dal/channelPartner');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');

class ChannelPartnerService {
  static async getChannelPartner(filters) {
    return ChannelPartnerDal.getChannelPartnerByFilter(filters);
  }

  static async sendInviteToChannelPartner(channelPartnerId, data) {
    const result = await ChannelPartnerDal.updateByPatch(
      channelPartnerId,
      data,
      'invitation_list'
    );
    return result;
  }

  static async listChannelPartnerPreferences(url) {
    const channelPartner =
      await ChannelPartnerDal.listChannelPartnerPreferences(url);
    if (channelPartner.length === 0) {
      throw new CustomError(ERROR_CODES.CHANNEL_PARTNER_NOT_FOUND);
    }
    return channelPartner[0];
  }

  static async getAllChannelPartners() {
    try {
      const result = await ChannelPartnerDal.getAllChannelPartners();
      return result;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }

  static async getChannelPartnerByParam(parameter, value) {
    try {
      const channelPartner = await ChannelPartnerDal.getByIndex(
        parameter,
        value
      );
      return channelPartner;
    } catch (error) {
      throw new CustomError(ERROR_CODES.INTERNAL_SERVER_ERROR);
    }
  }
}

module.exports = ChannelPartnerService;
