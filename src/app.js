const http = require('http');
const morgan = require('morgan');
const express = require('express');
const bodyParser = require('body-parser');
const swaggerUi = require('swagger-ui-express');
const cors = require('cors');
const compression = require('compression');
const swaggerDocument = require('./swagger.json');
const { setRouter } = require('./route/api');
const logger = require('./common/logger');
const { replaceError } = require('./utils/commonUtils');
// Global Error Handler
const { globalErrorHandler } = require('./utils/response');
const { getSecretFromKeyVault } = require('./common/keyVaultManager');
const { PORT } = require('./constant/constants');
const { initializeDatabase } = require('./common/cosmos');
const OrganisationCroneJob = require('./crons/organisation');
const OutcomesDbCronJob = require('./crons/program');

process.on('unhandledRejection', (err) => {
  logger.error(
    `Unhandled Rejection Details::${JSON.stringify(err, replaceError)}`
  );
});

process.on('uncaughtException', (err) => {
  logger.error(
    `Uncaught Exception Details::${JSON.stringify(err, replaceError)}`
  );
});

async function startServer() {
  try {
    const app = express();
    app.server = http.createServer(app);

    app.use(morgan('combined', { stream: logger.stream }));

    app.use(bodyParser.urlencoded({ extended: false }));
    // parse application/json
    app.use(
      bodyParser.json({
        limit: '2000kb',
      })
    );

    app.use(compression());

    app.disable('x-powered-by');

    // cors
    app.use(cors());

    // swagger ui
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

    setRouter(app);

    const port = await getSecretFromKeyVault(PORT);

    // Added Global Error handler as middleware
    app.use((err, req, res, next) => globalErrorHandler(err, req, res, next));
    const organisationCroneJob = new OrganisationCroneJob();
    const outcomesCronJob = new OutcomesDbCronJob();
    organisationCroneJob.checkAndUpdateExpiredOrganisations();
    outcomesCronJob.checkAndUpdateExpiredOutcomes();
    app.server.listen(port, () => {
      const protocol =
        app.server.address().address === '::' ||
        app.server.address().address === '0.0.0.0'
          ? 'http'
          : 'https';
      logger.info(
        `Started server on => ${protocol}://localhost:${app.server.address().port}`
      );
      logger.info(
        `Docs available on => ${protocol}://localhost:${app.server.address().port}/api-docs`
      );
    });
  } catch (error) {
    // Handle errors from getPort or server listen
    logger.error(`Error starting server: ${error}`);
  }
}

initializeDatabase()
  .then(() => {
    startServer();
  })
  .catch((error) => {
    logger.error(`Error initializing database: ${error}`);
    process.exit(1); // Exit with non-zero status code to indicate failure
  });

module.exports = { initializeDatabase };
