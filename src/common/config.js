require('dotenv').config();

const envVars = process.env;
const config = {
  isDirectoryApplicationLogsEnabled:
    envVars.IS_DIR_APPLICATION_LOGS_ENABLED || false,
};

module.exports = config;
