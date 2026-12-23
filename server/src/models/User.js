const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");


const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, unique: true },
  password: { type: String, required: true, minlength: 6 },
  createdAt: { type: Date, default: Date.now },
  isVerified: Boolean,
  role: { type: String, default: "student" },
  permissions: [String],
  verifyTokenHash: String,
  verifyTokenExpires: Date,
  failedLogins: { type: Number, default: 0 },
  lockUntil: Date,
  loginHistory: [{ at: Date, device: String, ip: String, status: String, alert: String }],
  knownDevices: [String],
  passwordChangedAt: Date,
  passwordHistory: [String],
  sessions: [{ sid: String, deviceId: String, device: String, ip: String, createdAt: Date }],
  resetTokenHash: String,
  resetTokenExpires: Date,
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};
module.exports = mongoose.model("User", userSchema);
