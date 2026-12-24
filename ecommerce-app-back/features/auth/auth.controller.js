const AuthService = require("./auth.service");

exports.signup = async (req, res, next) => {
  const user = await AuthService.signup(req.body);
  res.status(201).json({ success: true, message: "User is created, check your email for the code", data: user });
};

exports.resendOtp = async (req, res, next) => {
  const data = await AuthService.resendOtp(req.body);
  res.status(200).json({ success: true, message: "A new code was sent to your email", data });
};

exports.confirmEmail = async (req, res, next) => {
  const user = await AuthService.confirmEmail(req.body);
  res.status(200).json({ success: true, message: "Email confirmed successfully", data: user });
};

exports.login = async (req, res, next) => {
  const token = await AuthService.login(req.body);
  res.status(200).json({ success: true, data: token });
};

exports.forgetPassword = async (req, res, next) => {
  const data = await AuthService.forgetPassword(req.body);
  res.status(200).json({ success: true, message: "Reset link sent to your email", data });
};

exports.resetPassword = async (req, res, next) => {
  const data = await AuthService.resetPassword(req.params.token, req.body);
  res.status(200).json({ success: true, message: "Password reset successfully", data });
};
