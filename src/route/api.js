const express = require('express');
const userRouter = require('./user');
const organisationRouter = require('./organisation');
const onboardingRouter = require('./onboarding');
const orderRouter = require('./order');
// const faqRouter = require('./faq');
const programRouter = require('./program');
const notificationRouter = require('./notification');
const buyerOrgProgramRouter = require('./buyerOrganisationProgram');
const portfolioRouter = require('./portfolio');
const defaultDataRouter = require('./defaultData');
const { API_VERSION } = require('../constant/constants');
const channelPartnerRouter = require('./channelPartner');
const taskRouter = require('./task');

const router = express.Router();
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

const setRouter = async (app) => {
  const version = API_VERSION;
  const versionSecret = await getSecretFromKeyVault(version);

  router.use(`/${versionSecret}/user`, userRouter);
  router.use(`/${versionSecret}/organisation`, organisationRouter);
  router.use(`/${versionSecret}/onboarding`, onboardingRouter);
  router.use(`/${versionSecret}/order`, orderRouter);

  // router.use(`/${versionSecret}/faq`, faqRouter);
  router.use(`/${versionSecret}/program`, programRouter);
  router.use(`/${versionSecret}/notification`, notificationRouter);

  router.use(`/${versionSecret}/buyer-org-program`, buyerOrgProgramRouter);
  router.use(`/${versionSecret}/defaultData`, defaultDataRouter);
  router.use(`/${versionSecret}/portfolio`, portfolioRouter);
  router.use(`/${versionSecret}/channel-partner`, channelPartnerRouter);
  router.use(`/${versionSecret}/task`, taskRouter);

  app.use('/api', router);
  app.get('/status', (req, res) => res.send('OK'));
  app.get('/version', (req, res) => res.json({ version: versionSecret }));
  app.get('/health', (req, res) => res.json({ mysql: 'OK', redis: 'OK' }));
};

module.exports = { setRouter };
