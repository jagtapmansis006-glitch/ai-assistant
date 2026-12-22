const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { record } = require("../utils/securitylog.js");
const User = require("../models/User.js");
const { checkPassword } = require("../config/security.js");
const { sendMail } = require("../utils/mailer.js");
const LIFE = 15 * 60 * 1000;
const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
const forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: String(req.body.email) });
    const justSent = user?.resetTokenExpires > Date.now() + LIFE - 60000;
    if (user && !justSent) {
      const token = crypto.randomBytes(32).toString("hex");
      user.resetTokenHash = hash(token);
      user.resetTokenExpires = new Date(Date.now() + LIFE);
      await user.save();
      const link = `${process.env.APP_URL.replace(/\/$/, "")}/reset-password?token=${token}`;
      await sendMail(user.email, "Reset your password",
        `<p>This link works once, for 15 minutes.</p><p><a href="${link}">Reset password</a></p><p>If you did not ask for this, ignore this email.</p>`);
    }
  } catch (err) {
    console.error("Reset email failed:", err.message);
  }
  res.json({ message: "If that email is registered, a reset link has been sent." });
};
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    const weak = checkPassword(password);
    if (weak) return res.status(400).json({ message: weak });
    const user = await User.findOne({
      resetTokenHash: hash(String(token)),
      resetTokenExpires: { $gt: new Date() },
    });
    if (!user) return res.status(400).json({ message: "This link is invalid or expired." });
    const previous = [user.password, ...(user.passwordHistory || [])];
    for (const old of previous) {
      if (await bcrypt.compare(password, old))
        return res.status(400).json({ message: "You cannot reuse any of your last 3 passwords." });
    }
    user.passwordHistory = previous.slice(0, 2);
    user.passwordChangedAt = new Date();
    user.password = password;
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    user.isVerified = true;
    user.failedLogins = 0;
    user.lockUntil = undefined;
    user.sessions = [];
    await user.save();
    await record(user, req, "Password changed");
    res.json({ message: "Password changed. You can sign in now." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
module.exports = { forgotPassword, resetPassword };
