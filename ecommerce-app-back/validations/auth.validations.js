const { body } = require("express-validator");

const signupValidation = [
  body("name").trim().isLength({ min: 3, max: 30 }).withMessage("Name must be between 3 and 30 characters"),
  body("email").isEmail().withMessage("Please provide a valid email"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];

const confirmEmailValidation = [
  body("email").isEmail().withMessage("Please provide a valid email"),
  body("code").isLength({ min: 6, max: 6 }).withMessage("The code must be 6 characters"),
];

const loginValidation = [
  body("email").isEmail().withMessage("Please provide a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
];

const forgetPasswordValidation = [body("email").isEmail().withMessage("Please provide a valid email")];

const resetPasswordValidation = [
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];

module.exports = {
  signupValidation,
  confirmEmailValidation,
  loginValidation,
  forgetPasswordValidation,
  resetPasswordValidation,
};
