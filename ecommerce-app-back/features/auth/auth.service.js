const crypto = require("crypto");
const bcrypt = require("bcrypt");
const User = require("../users/users.model");
const AppError = require("../../utils/AppError");
const sendEmail = require("../../utils/sendEmail");
const emailTemplate = require("../../utils/emailTemplate");

class AuthService {
  static generateOtp() {
    return crypto.randomBytes(3).toString("hex").toUpperCase(); // 6 characters
  }

  static async signup(body) {
    const { name, email, password } = body;

    const existingUser = await User.findOne({ email });
    if (existingUser) throw new AppError("This email is already in use", 400);

    const hashedPassword = await bcrypt.hash(password, 10);
    const resetCode = this.generateOtp();

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      resetCode,
      resetCodeExpired: new Date(Date.now() + 10 * 60 * 1000),
      isConfirmed: false,
    });

    await sendEmail({
      to: user.email,
      subject: "Confirm your email",
      html: emailTemplate({
        title: "Confirm your email",
        message: "Use the code below to confirm your account.",
        code: resetCode,
      }),
      text: `Your confirmation code is ${resetCode}`,
    });

    return user;
  }

  static async resendOtp(body) {
    const { email } = body;

    const user = await User.findOne({ email });
    if (!user) throw new AppError("This user is not found", 404);
    if (user.isConfirmed) throw new AppError("This email is already confirmed", 400);

    const resetCode = this.generateOtp();
    user.resetCode = resetCode;
    user.resetCodeExpired = new Date(Date.now() + 10 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    await sendEmail({
      to: user.email,
      subject: "Your new confirmation code",
      html: emailTemplate({
        title: "New confirmation code",
        message: "Use the code below to confirm your account.",
        code: resetCode,
      }),
      text: `Your confirmation code is ${resetCode}`,
    });

    return { email: user.email };
  }

  static async confirmEmail(body) {
    const { email, code } = body;

    const findUser = await User.findOne({ email }).select("+resetCode +resetCodeExpired");
    if (!findUser) throw new AppError("This user is not found", 404);

    // check if the email is already confirmed
    if (findUser.isConfirmed) throw new AppError("This email is already confirmed", 400);

    if (findUser.resetCode !== code) throw new AppError("The code is wrong", 400);
    if (findUser.resetCodeExpired < Date.now()) {
      throw new AppError("The code has expired, please ask for a new one", 400);
    }

    findUser.isConfirmed = true;
    findUser.resetCode = undefined;
    findUser.resetCodeExpired = undefined;
    await findUser.save({ validateBeforeSave: false });

    return findUser;
  }

  static async login(body) {
    const { email, password } = body;

    const findUser = await User.findOne({ email }).select("+password");
    if (!findUser) throw new AppError("Invalid email or password", 401);
    if (!findUser.isConfirmed) throw new AppError("Please confirm your email first", 400);

    const isMatch = await findUser.comparePassword(password);
    if (!isMatch) throw new AppError("Invalid email or password", 401);

    const token = findUser.generateToken();
    return token;
  }

  static async forgetPassword(body) {
    const { email } = body;

    // check if email exists
    const findUser = await User.findOne({ email });
    if (!findUser) throw new AppError("This user is not found", 404);

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    findUser.resetToken = hashedToken;
    findUser.resetTokenExpired = new Date(Date.now() + 10 * 60 * 1000);
    await findUser.save({ validateBeforeSave: false });

    await sendEmail({
      to: findUser.email,
      subject: "Reset your password",
      html: emailTemplate({
        title: "Reset your password",
        message: `Send a POST request to ${process.env.RESET_PASSWORD_URL}/${resetToken} with your new password. The link expires in 10 minutes.`,
      }),
      text: `Reset link: ${process.env.RESET_PASSWORD_URL}/${resetToken}`,
    });

    return { email: findUser.email };
  }

  static async resetPassword(token, body) {
    const { password } = body;

    const resetToken = crypto.createHash("sha256").update(token).digest("hex");

    const findUser = await User.findOne({
      resetToken,
      resetTokenExpired: { $gt: Date.now() },
    }).select("+password");

    if (!findUser) throw new AppError("Token is invalid or has expired", 400);
    if (password.length < 6) throw new AppError("Password must be at least 6 characters", 400);

    findUser.password = await bcrypt.hash(password, 10);
    findUser.resetToken = undefined;
    findUser.resetTokenExpired = undefined;
    findUser.tokenVersion += 1; // every old token stops working
    await findUser.save();

    return { email: findUser.email };
  }
}

module.exports = AuthService;
