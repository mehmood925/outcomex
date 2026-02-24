const bcrypt = require('bcrypt');
const CustomError = require('./error');
const ERROR_CODES = require('../constant/errorMessages');
const {
  APPROVED,
  ACTIVE,
  REJECTED,
  INACTIVE,
  VERIFICATION_URL,
} = require('../constant/constants');
const UserService = require('../service/user');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');
const { generateTokenInHourTime } = require('./jwt');

function verifyUserExistsInSystem(userExists) {
  if (
    !userExists ||
    userExists.length === 0 ||
    (userExists?.length > 0 && userExists[0]?.is_deleted)
  ) {
    throw new CustomError(ERROR_CODES.USER_NOT_FOUND);
  }
}

function verifyExistingUser(userExists) {
  if (userExists?.length > 0 && !userExists[0]?.is_deleted) {
    throw new CustomError(ERROR_CODES.USER_ALREADY_EXISTS);
  }
}

function verifyExistingUserInvitation(userExists) {
  if (
    userExists?.length > 0 &&
    !userExists[0]?.is_deleted &&
    !userExists[0]?.invited_by
  ) {
    throw new CustomError(ERROR_CODES.USER_ALREADY_EXISTS);
  }
}

function verifyUserTerms(userExists) {
  if (
    userExists[0]?.terms_accepted !== undefined &&
    !userExists[0]?.terms_accepted
  ) {
    throw new CustomError(ERROR_CODES.USER_TERMS_NOT_ACCEPTED);
  }
}

function verifyUserRole(user, userType) {
  if (user?.role !== userType) {
    throw new CustomError(ERROR_CODES.USER_ROLE_NOT_ALLOWED);
  }
}

function verifyInvitedUser(invitedUser) {
  if (
    invitedUser &&
    invitedUser.length > 0 &&
    invitedUser[0]?.invited_by &&
    !invitedUser[0].is_verified
  ) {
    throw new CustomError(
      !invitedUser[0]?.invited_by
        ? ERROR_CODES.USER_NOT_INVITED
        : ERROR_CODES.USER_INVITATION_NOT_VERIFIED
    );
  }
}

function handleBuyerStatus(organisationStatus, organisationId) {
  return new Promise((resolve, reject) => {
    try {
      switch (organisationStatus) {
        case APPROVED:
          UserService.handleUserStatus(ACTIVE, organisationId)
            .then(() => resolve())
            .catch((error) => reject(error));
          break;
        case REJECTED:
          UserService.handleUserStatus(INACTIVE, organisationId)
            .then(() => resolve())
            .catch((error) => reject(error));
          break;
        default:
          resolve();
          break;
      }
    } catch (error) {
      reject(error);
    }
  });
}

async function handleInvitedUser(invitedUser) {
  if (
    invitedUser?.length > 0 &&
    invitedUser[0]?.invited_by &&
    invitedUser[0].is_verified &&
    !invitedUser[0].is_deleted
  ) {
    await UserService.deleteUser(invitedUser[0].id);
    return true;
  }
  return false;
}

function validateOrganisation(userExists, organisationName) {
  if (
    userExists?.length > 0 &&
    !userExists[0]?.is_deleted &&
    userExists[0].organisation.title.toLowerCase() !==
      organisationName.toLowerCase()
  ) {
    throw new CustomError(ERROR_CODES.USER_EXIST_IN_ORGANISATION);
  }
}

async function signupValidations(userExists, organisationName) {
  verifyExistingUserInvitation(userExists);
  verifyInvitedUser(userExists);
  validateOrganisation(userExists, organisationName);
  const res = await handleInvitedUser(userExists);
  return res;
}

async function preparePasswordAndLink(password, email) {
  const hashedPassword = await bcrypt.hash(password, 10);

  const verificationUrl = await getSecretFromKeyVault(VERIFICATION_URL);
  const verificationToken = await generateTokenInHourTime(email, '168h');
  return {
    link: `${verificationUrl}${verificationToken}`,
    hashedPassword,
    verificationToken,
  };
}

module.exports = {
  verifyExistingUser,
  verifyUserTerms,
  verifyUserExistsInSystem,
  verifyExistingUserInvitation,
  verifyUserRole,
  verifyInvitedUser,
  handleBuyerStatus,
  handleInvitedUser,
  validateOrganisation,
  signupValidations,
  preparePasswordAndLink,
};
