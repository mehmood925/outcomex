const validationMiddleware =
  (validationObject, isGet = false) =>
  (req, res, next) => {
    let body;
    if (Object.keys(req.query).length > 0) {
      body = req.query ? req.query : isGet;
    } else {
      body = req.body ? req.body : isGet;
    }
    const { error } = validationObject.validate(body);
    if (error) {
      return res.status(400).send({ code: 400, message: error.message });
    }
    return next();
  };

module.exports = validationMiddleware;
