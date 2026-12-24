const { validationResult } = require("express-validator");
const AppError = require("../utils/AppError");

// Runs the express-validator chains of a route and reports every error at once.
const validate = (validations) => async (req, res, next) => {
  await Promise.all(validations.map((validation) => validation.run(req)));

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new AppError(errors.array().map((error) => error.msg).join(", "), 400));
  }

  next();
};

module.exports = validate;
