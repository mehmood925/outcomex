// Applicaton common response handler
const { v4: uuidv4 } = require('uuid');

const CustomError = require('./error');
const logger = require('../common/logger');

const responseHandler = (data) => {
  const {
    response,
    message,
    result,
    code = 200,
    errors = null,
    isSuccess = true,
  } = data;
  return response.status(code).json({
    code,
    errors,
    message,
    result,
    isSuccess,
  });
};

const customResponseHandler = (data) => {
  const { code, isSuccess, result } = data;
  return {
    code,
    isSuccess,
    result,
  };
};

// eslint-disable-next-line no-unused-vars
const globalErrorHandler = (err, request, response, next) => {
  if (!(err instanceof CustomError)) {
    if (err instanceof Error) {
      err = new CustomError({
        message: err.message,
      });
    }
  }
  const uuid = uuidv4();
  logger.log('error', `error tracking id <${uuid}> `, {
    meta: { error: err.stack },
  });
  if (err.message.startsWith('One of the input values is invalid')) {
    err = new CustomError({
      message: `Sorry, We ran into a problem. Please contact customer support with this tracking id <${uuid}> if the problem still persists.`,
    });
    err.code = 400;
  }
  if (
    err.message.startsWith(
      'Entity with the specified id does not exist in the system'
    )
  ) {
    err = new CustomError({
      message: `The requested item does not exist`,
    });
    err.code = 404;
  }
  return responseHandler({
    response,
    message: err.message,
    result: null,
    code: err.code || 500,
    errors: [err],
    isSuccess: false,
  });
};

module.exports = {
  responseHandler,
  globalErrorHandler,
  customResponseHandler,
};
