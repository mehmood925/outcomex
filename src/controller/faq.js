const faqService = require('../service/faq');
const { responseHandler } = require('../utils/response');
const SUCCESS_CODES = require('../constant/successMessage');

class faqController {
  static async listFaq(res) {
    const result = await faqService.listFaq();
    return responseHandler({
      response: res,
      ...SUCCESS_CODES.DEFAULT,
      result,
      isSuccess: true,
    });
  }
}
module.exports = faqController;
