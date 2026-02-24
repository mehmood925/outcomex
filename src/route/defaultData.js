const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const DefaultDataController = require('../controller/defaultData');

const router = express.Router();

router.post(
  '/list-default-data',
  authMiddleware,
  DefaultDataController.listDefaultData
);

module.exports = router;
