const AppError = require("../utils/AppError");

const handleCastError = (err) => new AppError(`Invalid ${err.path}: ${err.value}`, 400);
const handleDuplicateKey = (err) => {
  const field = Object.keys(err.keyValue || {})[0];
  return new AppError(`Duplicate value for ${field}: "${err.keyValue?.[field]}". Please use another value`, 400);
};
const handleValidationError = (err) =>
  new AppError(Object.values(err.errors).map((item) => item.message).join(", "), 400);
const handleJWTError = () => new AppError("Invalid token, please login again", 401);
const handleJWTExpired = () => new AppError("Token expired, please login again", 401);
const handleMulterError = (err) => new AppError(`Upload error: ${err.message}`, 400);

const globalError = (err, req, res, next) => {
  let error = err;

  if (error.name === "CastError") error = handleCastError(error);
  else if (error.code === 11000) error = handleDuplicateKey(error);
  else if (error.name === "ValidationError") error = handleValidationError(error);
  else if (error.name === "JsonWebTokenError") error = handleJWTError();
  else if (error.name === "TokenExpiredError") error = handleJWTExpired();
  else if (error.name === "MulterError") error = handleMulterError(error);

  const statusCode = error.statusCode || 500;
  const isOperational = error.isOperational === true;

  if (!isOperational) console.log(error);

  res.status(statusCode).json({
    success: false,
    message: isOperational ? error.message : "Something went wrong, please try again later",
    // development shows the stack, production hides it
    ...(process.env.NODE_ENV === "development" && !isOperational ? { stack: error.stack } : {}),
  });
};

module.exports = globalError;
