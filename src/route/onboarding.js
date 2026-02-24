const express = require('express');
const onboardingController = require('../controller/onboarding');

const onboardingRouter = express.Router();
const validationMiddleware = require('../middleware/validation');
const OnboardingValdation = require('../validations/onboarding');
const { authMiddleware } = require('../middleware/auth');

onboardingRouter.post(
  '/save-preference-location',
  authMiddleware,
  validationMiddleware(OnboardingValdation.savePerferenceLocation),
  onboardingController.savePerferenceLocation
);

onboardingRouter.post(
  '/save-additional-preference',
  authMiddleware,
  validationMiddleware(OnboardingValdation.saveAdditionalPerferences),
  onboardingController.saveAdditionalPerferences
);

onboardingRouter.post(
  '/impact-strategy/save-beneficiary',
  authMiddleware,
  validationMiddleware(OnboardingValdation.saveBeneficiary),
  onboardingController.saveBeneficiaryClassifications
);

onboardingRouter.post(
  '/impact-strategy/update-impact-strategy',
  authMiddleware,
  validationMiddleware(OnboardingValdation.updateImpactStrategy),
  onboardingController.updateImpactStrategy
);

onboardingRouter.post(
  '/update-onboarding-status',
  authMiddleware,
  validationMiddleware(OnboardingValdation.updateOnboardingStatus),
  onboardingController.updateOnboardingStatus
);

onboardingRouter.post(
  '/save-focus-area',
  authMiddleware,
  validationMiddleware(OnboardingValdation.saveFocusArea),
  onboardingController.saveFocusArea
);

onboardingRouter.post(
  '/seller/save-profile-info',
  authMiddleware,
  validationMiddleware(OnboardingValdation.saveProfileInfo),
  onboardingController.saveProfileInfo
);

onboardingRouter.get(
  '/get-footprint',
  authMiddleware,
  onboardingController.getFootprint
);

module.exports = onboardingRouter;
