const mongoose = require("mongoose");
const slugify = require("slugify");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      unique: true,
      minLength: [3, "Name must be at least 3 characters"],
      maxLength: [30, "Name must be at most 30 characters"],
    },
    slug: { type: String },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: [true, "Password is required"], minLength: 6, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    image: { type: String },
    isConfirmed: { type: Boolean, default: false },
    resetCode: { type: String, select: false },
    resetCodeExpired: { type: Date, select: false },
    resetToken: { type: String, select: false },
    resetTokenExpired: { type: Date, select: false },
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

userSchema.pre("save", function () {
  if (this.name) this.slug = slugify(this.name, { lower: true });
});

userSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate() || {};
  const name = update.name || update.$set?.name;
  if (name) this.set({ slug: slugify(name, { lower: true }) });
});

userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role, tokenVersion: this.tokenVersion },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

// password and the reset codes never leave the server
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.resetCode;
  delete user.resetToken;
  delete user.resetCodeExpired;
  delete user.resetTokenExpired;
  return user;
};

const User = mongoose.model("User", userSchema);

module.exports = User;
