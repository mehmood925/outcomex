const express = require('express');
const validationMiddleware = require('../middleware/validation');
const { strictAuthMiddleware, authMiddleware } = require('../middleware/auth');
const ChannelPartner = require('../controller/channelPartner');
const ChannelPartnerValidation = require('../validations/channelPartner');

const { OX_ADMIN_TYPE } = require('../constant/constants');
const {
  organisationValidationMiddleware,
} = require('../middleware/organisationValidation');

const router = express.Router();
router.post(
  '/list-channel-partner-preferences',
  authMiddleware,
  validationMiddleware(ChannelPartnerValidation.listChannelPartnerPreferences),
  organisationValidationMiddleware,
  ChannelPartner.listChannelPartnerPreferences
);

router.get(
  '/admin/get-all-channel-partners',
  strictAuthMiddleware([OX_ADMIN_TYPE]),
  ChannelPartner.getAllChannelPartners
);

module.exports = router;
