const router = require("express").Router();
const { signup, resendOtp, confirmEmail, login, forgetPassword, resetPassword } = require("./auth.controller");
const {
  signupValidation,
  confirmEmailValidation,
  loginValidation,
  forgetPasswordValidation,
  resetPasswordValidation,
} = require("../../validations/auth.validations");
const validate = require("../../middlewares/validate");
const auth = require("../../middlewares/authMiddleware");
const { upload } = require("../../config/cloudinary");
const User = require("../users/users.model");

router.post("/signup", validate(signupValidation), signup);
router.post("/resend-otp", validate(forgetPasswordValidation), resendOtp);
router.post("/confirm-email", validate(confirmEmailValidation), confirmEmail);
router.post("/login", validate(loginValidation), login);
router.post("/forget-password", validate(forgetPasswordValidation), forgetPassword);
router.post("/reset-password/:token", validate(resetPasswordValidation), resetPassword);
router.get("/me", auth, (req, res) => {
  res.status(200).json({ success: true, data: req.user });
});
router.patch("/me", auth, upload.single("image"), async (req, res, next) => {
  try {
    const updates = {};
    if (req.body?.name && req.body.name.trim().length >= 3) {
      updates.name = req.body.name.trim();
    }
    if (req.file?.path) {
      updates.image = req.file.path;
    }
    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({ success: true, message: "Profile updated", data: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
