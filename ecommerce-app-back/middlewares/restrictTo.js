const AppError = require("../utils/AppError");

const restrictTo = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    throw new AppError("You do not have permission to perform this action", 403);
  }
  next();
};

module.exports = restrictTo;
