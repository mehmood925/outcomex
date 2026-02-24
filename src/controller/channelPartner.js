const ChannelPartnerService = require('../service/channelPartner');
const { responseHandler } = require('../utils/response');
const SUCCESS_CODES = require('../constant/successMessage');

class ChannelPartnerController {
  static async getCPPreferences(filters) {
    const result = await ChannelPartnerService.getChannelPartner(filters);
    return result;
  }

  static async sendInviteToChannelPartner(channelPartnerId, data) {
    const result = await ChannelPartnerService.sendInviteToChannelPartner(
      channelPartnerId,
      data
    );
    return result;
  }

  static async listChannelPartnerPreferences(req, res, next) {
    try {
      const { url } = req.query;
      const result =
        await ChannelPartnerService.listChannelPartnerPreferences(url);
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

  static async getAllChannelPartners(req, res, next) {
    try {
      const result = await ChannelPartnerService.getAllChannelPartners();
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

module.exports = ChannelPartnerController;
