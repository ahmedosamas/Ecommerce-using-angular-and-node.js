const { param } = require("express-validator");

const userIdValidation = [param("id").isMongoId().withMessage("Invalid user id")];

module.exports = { userIdValidation };
