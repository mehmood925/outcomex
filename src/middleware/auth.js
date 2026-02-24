const logger = require('../common/logger');
const CustomError = require('../utils/error');
const ERROR_CODES = require('../constant/errorMessages');
const { verifyToken } = require('../utils/jwt');
const UserDal = require('../dal/user');

function prepareLoggedUser(user, req) {
  delete user[0].password;
  const [loggedUser] = user;
  req.headers.loggedUser = loggedUser;
}

async function verifyAuthToken(tokens) {
  const decoded = await verifyToken(tokens[1]);
  if (!decoded) {
    throw new CustomError(ERROR_CODES.AUTH_TOKEN_EXPIRED);
  }

  if (decoded?.exp) {
    const currentTimestamp = Math.floor(Date.now() / 1000);
    if (currentTimestamp > decoded.exp) {
      throw new CustomError(ERROR_CODES.AUTH_TOKEN_EXPIRED);
    }
  }
  return decoded;
}

function checkAndGetAuthToken(req) {
  if (!req.headers.authorization) {
    throw new CustomError(ERROR_CODES.AUTH_TOKEN_EXPIRED);
  }

  const tokens = req.headers.authorization.split(' ');
  return tokens;
}

// eslint-disable-next-line consistent-return
const authMiddleware = async (req, res, next) => {
  try {
    const tokens = checkAndGetAuthToken(req);

    if (
      tokens &&
      tokens.length > 0 &&
      tokens[0] === 'Bearer' &&
      tokens[1] &&
      tokens[1] !== 'null'
    ) {
      const decoded = await verifyAuthToken(tokens);
      const user = await UserDal.getByIndex('id', decoded?.data?.userId);
      if (!user.length || user[0]?.isDeleted) {
        throw new CustomError(ERROR_CODES.UNAUTHENTICATED);
      }
      prepareLoggedUser(user, req);
      return next();
    }
    return res
      .status(401)
      .send({ code: 401, message: 'Authorization header is required' });
  } catch (error) {
    logger.log('error', 'policy list error ', { meta: { error: error.stack } });
    next(error);
  }
};

// eslint-disable-next-line consistent-return
const strictAuthMiddleware = (roles) => async (req, res, next) => {
  try {
    const tokens = checkAndGetAuthToken(req);

    if (
      tokens &&
      tokens.length > 0 &&
      tokens[0] === 'Bearer' &&
      tokens[1] &&
      tokens[1] !== 'null'
    ) {
      const decoded = await verifyAuthToken(tokens);
      const user = await UserDal.getByIndex('id', decoded?.data?.userId);

      const isValidRole = roles.some((role) => user[0]?.role === role);

      if (!isValidRole || !user.length || user[0]?.isDeleted) {
        throw new CustomError(ERROR_CODES.UNAUTHENTICATED);
      }
      prepareLoggedUser(user, req);
      return next();
    }
    return res
      .status(401)
      .send({ code: 401, message: 'Authorization header is required' });
  } catch (error) {
    logger.log('error', 'policy list error ', { meta: { error: error.stack } });
    next(error);
  }
};

module.exports = {
  authMiddleware,
  strictAuthMiddleware,
};
