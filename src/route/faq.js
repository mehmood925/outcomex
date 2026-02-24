const express = require('express');
const faqController = require('../controller/faq');
// const validationMiddleware = require('../middleware/validation');
const { authMiddleware } = require('../middleware/auth');

const faqRouter = express.Router();

faqRouter.get('/list-faqs', authMiddleware, faqController.listFaq);
module.exports = faqRouter;
