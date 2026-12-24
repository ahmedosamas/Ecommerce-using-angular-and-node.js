const { promisify } = require("util");
const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");
const User = require("../features/users/users.model");

const jwtVerify = promisify(jwt.verify);

const auth = async (req, res, next) => {
  // Bearer token
  if (!req.headers.authorization || !req.headers.authorization.startsWith("Bearer")) {
    throw new AppError("You are not logged in, please login first", 401);
  }

  const token = req.headers.authorization.split(" ")[1];
  const payload = await jwtVerify(token, process.env.JWT_SECRET);

  const user = await User.findById(payload.id);
  if (!user) throw new AppError("The user of this token no longer exists", 401);

  // Logging out (or resetting the password) bumps tokenVersion and kills old tokens.
  if (user.tokenVersion !== payload.tokenVersion) {
    throw new AppError("Token is no longer valid, please login again", 401);
  }

  req.user = user;
  next();
};

module.exports = auth;
