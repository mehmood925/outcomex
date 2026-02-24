const jwt = require('jsonwebtoken');
const CustomError = require('./error');
const ERROR_CODES = require('../constant/errorMessages');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');
const { JWT_SECRET } = require('../constant/constants');

const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    throw new CustomError(ERROR_CODES.SOMETHING);
  }
};

const verifyToken = async (token) => {
  try {
    const jwtSecret = await getSecretFromKeyVault(JWT_SECRET);
    return jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
  } catch (error) {
    throw new CustomError(ERROR_CODES.AUTH_TOKEN_EXPIRED);
  }
};

const generateTokenInHourTime = async (data, hourTime) => {
  const jwtSecret = await getSecretFromKeyVault(JWT_SECRET);
  return jwt.sign({ data }, jwtSecret, {
    expiresIn: hourTime,
    algorithm: 'HS256',
  });
};

const generateToken = async (data) => {
  const jwtSecret = await getSecretFromKeyVault(JWT_SECRET);
  return jwt.sign({ data }, jwtSecret, {
    expiresIn: '12h',
    algorithm: 'HS256',
  });
};

module.exports = {
  decodeToken,
  verifyToken,
  generateToken,
  generateTokenInHourTime,
};
