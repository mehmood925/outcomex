module.exports = {
  SOMETHING: {
    code: 400,
    message: 'Something went wrong',
  },
  AUTH_TOKEN_EXPIRED: {
    code: 401,
    message: 'Auth token expired or invalid',
  },
  AUTH_TOKEN_INVALID: {
    code: 401,
    message: 'Auth token is invalid',
  },
  USER_NOT_FOUND: {
    code: 404,
    message: 'User not found',
  },
  USER_ALREADY_EXISTS: {
    code: 400,
    message: 'User Already Exists',
  },
  USER_NOT_INVITED: {
    code: 400,
    message: 'User Not Invited',
  },
  USER_INVITATION_NOT_VERIFIED: {
    code: 400,
    message: 'User Invitation Not Verified',
  },
  USER_TERMS_NOT_ACCEPTED: {
    code: 400,
    message:
      'Please accept the Terms and Conditions to make a purchase request',
  },
  USER_ROLE_NOT_ALLOWED: {
    code: 400,
    message: 'User Role Not Allowed',
  },
  USER_NAME_NOT_UNIQUE: {
    code: 403,
    message: 'Username is not unique',
  },
  COMMENT_NOT_FOUND: {
    code: 402,
    message: 'Comment not found',
  },
  REACTION_FOUND: {
    code: 402,
    message: 'ALREADY REACTED',
  },
  REACTION_NOT_FOUND: {
    code: 402,
    message: 'Reaction not found',
  },
  NOT_FOUND: {
    code: 404,
    message: 'Record Not found',
  },
  ALREADY_VERIFIED: {
    code: 400,
    message: 'User already verified. Please sign-in to proceed',
  },
  NOT_VERIFIED: {
    code: 400,
    message: 'User is not verified. Please verify your email',
  },
  USER_DELETED: {
    code: 404,
    message: 'User does not exist or has been deleted',
  },
  INVALID_CREDENTIALS: {
    code: 401,
    message: 'Invalid credentials',
  },
  TOKEN_VALIDATION_FAILED: {
    code: 400,
    message:
      'The reset password link has been expired. Please request a new one',
  },
  RESET_PASSWORD_VALIDATION_FAILED: {
    code: 400,
    message:
      'Password Should Be Betweem 8 - 26 Characters And Must Include Atleast One Lower Case, Upper Case, Numeric And Symbol',
  },
  ERROR_UPDATING_EXPIRATION_ORGANISTIONS: {
    code: 500,
    message: 'Error Updating Status Expired Organistions',
  },
  ERROR_FETCHING_EXPIRED_ORGANISTIONS: {
    code: 500,
    message: 'Error Fetching Expired Organistions',
  },
  ERROR_EXPIRING_ORGANISTION: {
    code: 500,
    message: 'Error Expiring Organistion',
  },
  ORGANISATION_ALREADY_EXISTS: {
    code: 400,
    message: 'Organisation Already Exists',
  },
  ORGANISATION_NOT_FOUND: {
    code: 404,
    message: 'Organisation not found',
  },
  TASK_NOT_FOUND: {
    code: 404,
    message: 'Task not found',
  },
  INTERNAL_SERVER_ERROR: {
    code: 500,
    message: 'Internal server error',
  },
  IMPACT_AREA_NOT_FOUND: {
    code: 404,
    message: 'Impact area not found',
  },
  SUB_IMPACT_AREA_NOT_FOUND: {
    code: 404,
    message: 'Sub Impact area not found',
  },
  UNAUTHENTICATED: {
    code: 401,
    message: 'User is not authenticated',
  },
  UNAUTHORIZED: {
    code: 401,
    message: 'User is not authorized',
  },
  BENEFICIARY_CLASSIFICATION_NOT_FOUND: {
    code: 404,
    message: 'Beneficiary Classification not found',
  },
  PROGRAM_NOT_FOUND: {
    code: 404,
    message: 'some Program not found',
  },
  RECORD_EXISTS: {
    code: 400,
    message: 'Record Already Exists',
  },
  DEFAULT_PORTFOLIO_UPDATION: {
    code: 400,
    message: 'Default portfolio cannot be updated.',
  },
  PORTFOLIO_NOT_FOUND: {
    code: 404,
    message: 'Portfolio not found',
  },
  CHANNEL_PARTNER_NOT_FOUND: {
    code: 404,
    message: 'Channel Partner not found',
  },
  PREFERENCE_NOT_FOUND: {
    code: 400,
    message: 'Please add the preferences to the portfolio to add the programs',
  },
  INVALID_PREFERENCES: {
    code: 400,
    message: 'Please provide preferences which belong to your organisation',
  },
  ADMIN_USER_NOT_FOUND: {
    code: 404,
    message: 'OX Admin not found.',
  },
  NOT_ALLOWED: {
    code: 400,
    message: 'Only OX Admin can invite new OX Admin',
  },
  SAME_STATUS: {
    code: 400,
    message: 'Cannot update to current status',
  },
  STATUS_NOT_ALLOWED: {
    code: 400,
    message: 'Cannot update to this status',
  },
  CANNOT_UPDATE_INVITED: {
    code: 404,
    message: 'Initiated Tasks can only update pending organisation',
  },
  INVALID_STATUS_ORG: {
    code: 404,
    message: 'Organisation ststus and Task status does not match',
  },
  REJECTED_NOT_ALLOWED: {
    code: 400,
    message: 'Cannot update a transaction once it is cancelled',
  },
  INSUFFICIENT_BALANCE: {
    code: 400,
    message:
      'Sorry, We ran out of the Outcomes in one of your ordered programs',
  },
  INCONSISTANCY_ISSUE: {
    code: 400,
    message: 'Sorry, We ran into a problem. Please contact administration',
  },
  INVITATION_VALIDATION: {
    code: 400,
    message:
      'Unable to send invitation. You cannot invite yourself or re-invite existing user.',
  },
  BUYER_INVITATION_PAYLOAD_VALIDATION: {
    code: 400,
    message: 'Required keys are missing.',
  },
  CANNOT_DELETE_LOGGEDIN_USER: {
    code: 400,
    message: 'Unable to delete user. You cannot delete yourself.',
  },
  ERROR_EXPIRING_ORGANISTION_ADMIN: {
    code: 500,
    message: 'Error sending organisation expiration notification to OX Admins',
  },
  ONLY_ASSIGNABLE_TO_ADMIN: {
    code: 400,
    message: 'Tasks can only be assigned to OX Admins',
  },
  ERROR_UPDATING_BUYERS: {
    code: 400,
    message: 'Error updating buyers.',
  },
  ORGANISATION_NOT_APPROVED: {
    code: 400,
    message: 'Unable to proceed, Your organisation is not approved',
  },
  ORGANISATION_DILIGENCE_EXPIRED: {
    code: 400,
    message: `Unable to proceed, Your organisation's diligence has expired`,
  },
  USER_EXIST_IN_ORGANISATION: {
    code: 400,
    message: `Unable to proceed, This user is already associated with another organisation.`,
  },
  PROGRAMS_MUST_BELONG_TO_ONE_ORG: {
    code: 400,
    message: 'All selected outcomes must belong to one organisation',
  },
  SELECT_SELLER_NORMAL_ORDER: {
    code: 400,
    message:
      'Please select the outcomes from a seller organisation if you wish to transfer outcomes from seller organisation to buyer',
  },
  SELECT_BUYER_REVERSE_ORDER: {
    code: 400,
    message:
      'Please select the outcomes from a buyer organisation if you wish to transfer outcomes from buyer organisation to seller',
  },
  SELECT_VALID_FROM_BUYER_REVERSE_ORDER: {
    code: 400,
    message:
      'Please select those outcomes that belongs to your selected seller organisation only if you wish to transfer from buyer organisation to seller organisation',
  },
  PROGRAMS_MUST_NOT_REPEAT: {
    code: 400,
    message: 'Please do not repeat outcomes in your request',
  },
  DILIGENCE_EXPIRATION_VALIDATION: {
    code: 400,
    message:
      'Unable to proceed. Your organization is pending approval or has not yet expired.',
  },
  FORGOT_PASSWORD_VALIDATION: {
    code: 400,
    message:
      'Action required: Prior to proceeding, please sign up to continue.',
  },
  FROM_ORG_MUST_BE_SELLER_IN_NORMAL_TRANSFER: {
    code: 400,
    message:
      'Sender organistion should be seller if you wish to transfer outcomes from seller organisation',
  },
  FROM_ORG_NOT_MATCHED: {
    code: 400,
    message:
      'Your provided from organisation and the program producer organisation does not match',
  },
  FROM_ORG_MUST_BE_BUYER_IN_REVERSE_TRANSFER: {
    code: 400,
    message:
      'Sender organistion should be buyer if you wish to transfer outcomes from buyer organisation',
  },
  TO_ORG_MUST_BE_BUYER_IN_NORMAL_TRANSFER: {
    code: 400,
    message:
      'Receiver organistion should be buyer if you wish to transfer outcomes from seller organisation',
  },
  TO_ORG_MUST_BE_SELLER_IN_REVERSE_TRANSFER: {
    code: 400,
    message:
      'Receiver organistion should be seller if you wish to transfer outcomes from buyer organisation',
  },
  MUST_BE_ATLEAST_ONE_PROGRAM: {
    code: 400,
    message: 'Please add atleast one outcome to transfer',
  },
  IN_REVERSE_ORDER_TO_ORG_AND_PROGRAMS_MUST_SAME: {
    code: 400,
    message:
      'When transferring from buyer to seller, toOrg and program organisation id must match',
  },
  PROGRAMS_NOT_PURCHASED: {
    code: 400,
    message:
      'Sorry, Some requested programs is not purchased by the buyer organisation',
  },
  INVALID_SELLER_ORG: {
    code: 400,
    message: 'Invalid seller organisation',
  },
  ERROR_FETCHING_TASK_FILTERS: {
    code: 500,
    message:
      'Re-Try again in a moment, there occurred a problem fetching filters for listed tasks',
  },
  ERROR_FETCHING_SELLER_PROGRAM_FILTERS: {
    code: 500,
    message:
      'Re-Try again in a moment, there occurred a problem fetching filters for seller market place programs',
  },
  ERROR_FETCHING_ADMIN_PROGRAM_FILTERS: {
    code: 500,
    message:
      'Re-Try again in a moment, there occurred a problem fetching filters for admin programs',
  },
  ERROR_FETCHING_SIMILAR_SELLER_PROGRAMS: {
    code: 500,
    message:
      'Re-Try again in a moment, there occurred a problem fetching similar seller programs',
  },
  ERROR_FETCHING_STATS_SELLER_PROGRAMS: {
    code: 500,
    message:
      'Re-Try again in a moment, there occurred a problem fetching stats for seller programs',
  },
  COUNTRY_NOT_FOUND(countryName) {
    return { code: 404, message: `Country '${countryName}' not found.` };
  },
  ENTITY_TYPE_NOT_FOUND(entityType) {
    return { code: 404, message: `Entity Type '${entityType}' not found.` };
  },
  ENTITY_VALUE_NOT_FOUND(entityValue) {
    return { code: 404, message: `Entity Value '${entityValue}' not found.` };
  },
  CLASSIFICATION_NOT_FOUND(classification) {
    return {
      code: 404,
      message: `Beneficiary Classification '${classification}' not found.`,
    };
  },
  TYPE_NOT_FOUND(type) {
    return { code: 404, message: `Beneficiary Type '${type}' not found` };
  },
  AREA_NOT_FOUND(impactArea) {
    return { code: 404, message: `Impact Area '${impactArea}' not found` };
  },
  SUB_IMPACT_NOT_FOUND(subImpactArea) {
    return {
      code: 404,
      message: `Sub-Impact Area '${subImpactArea}' not found`,
    };
  },
  INVALID_BUYER_ORG: {
    code: 400,
    message: 'Invalid buyer organisation',
  },
  CANNOT_ASSIGN_OUTCOME(title) {
    return {
      code: 400,
      message: `The outcome '${title}' already belong to a seller organisation`,
    };
  },
  CANNOT_ASSIGN_OUTCOME_TO_BUYER: {
    code: 400,
    message: 'Outcomes cannot be assigned to buyer organisations',
  },
  OUTCOME_NOT_BELONG_TO_USER: {
    code: 400,
    message: 'Outcome does not belong to this seller',
  },
  EXTENSION_NOT_SUPPORTED: {
    code: 400,
    message: 'The file extension is not supported',
  },
  FILE_EXCEEDS_SIZE_LIMIT: {
    code: 400,
    message: 'The file exceeds the size limit',
  },
  ERROR_EXPIRING_OUTCOMES: {
    code: 500,
    message: 'Error Expiring Outcomes',
  },
  NO_FILE_FOUND: {
    code: 400,
    message: 'No File Found',
  },
  NO_URL_FOUND: {
    code: 400,
    message: 'No Url Found',
  },
  INVALID_ORG: {
    code: 400,
    message: 'Invalid Organisation',
  },
};
