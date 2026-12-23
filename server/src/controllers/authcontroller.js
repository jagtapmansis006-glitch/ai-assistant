const crypto = require("crypto");
const User = require("../models/User.js");
const { checkPassword } = require("../config/security.js");
const { sendMail } = require("../utils/mailer.js");
const { startSession } = require("../utils/sessions.js");
const { record } = require("../utils/securitylog.js");
const { permissionsFor } = require("../config/roles.js");
const MAX_AGE = 90 * 24 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
const sendVerification = async (user) => {
  const token = crypto.randomBytes(32).toString("hex");
  user.verifyTokenHash = hash(token);
  user.verifyTokenExpires = new Date(Date.now() + DAY);
  await user.save();
  const link = `${process.env.APP_URL.replace(/\/$/, "")}/verify-email?token=${token}`;
  await sendMail(user.email, "Verify your email",
    `<p>Click to verify your account. The link works for 24 hours.</p><p><a href="${link}">Verify email</a></p>`);
};
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });
    if ((await require("../models/Setting.js").findOne())?.registrationOpen === false)
      return res.status(403).json({ message: "Registration is currently closed." });
    const weak = checkPassword(password);
    if (weak) return res.status(400).json({ message: weak });
    if (await User.findOne({ email: String(email) }))
      return res.status(409).json({ message: "Email already in use" });
    const user = await User.create({ name, email: String(email), password, isVerified: false, passwordChangedAt: new Date() });
    try {
      await sendVerification(user);
    } catch (err) {
      console.error("Email failed:", err.message);
      return res.status(201).json({ message: "Account created, but the email failed. Try signing in and resend the link." });
    }
    res.status(201).json({ message: "Check your email to verify your account." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email) });
    const locked = { message: "Account locked after too many attempts. Try again in 15 minutes or reset your password." };
    if (user?.lockUntil > Date.now()) return res.status(423).json(locked);
    if (!user || !(await user.comparePassword(String(password)))) {
      if (user) {
        const updated = await User.findByIdAndUpdate(user._id, { $inc: { failedLogins: 1 } }, { new: true });
        if (updated.failedLogins >= 5) {
          await User.updateOne({ _id: user._id }, { failedLogins: 0, lockUntil: new Date(Date.now() + 15 * 60 * 1000) });
          await record(user, req, "Account locked");
          return res.status(423).json(locked);
        }
        await record(user, req, "Wrong password");
      }
      return res.status(401).json({ message: "Invalid email or password" });
    }
    await User.updateOne({ _id: user._id }, { failedLogins: 0, $unset: { lockUntil: 1 } });
    if (user.isVerified === false)
      return res.status(403).json({ message: "Please verify your email first." });
    if (!user.passwordChangedAt)
      await User.updateOne({ _id: user._id }, { passwordChangedAt: new Date() });
    else if (Date.now() - user.passwordChangedAt > MAX_AGE)
      return res.status(403).json({ message: "Your password has expired. Use Forgot password to set a new one." });

    if (user.email === String(process.env.ADMIN_EMAIL || "").trim().toLowerCase() && user.role !== "admin") {
      user.role = "admin";
      await User.updateOne({ _id: user._id }, { role: "admin" });
    }
    await record(user, req, "Signed in");
    res.json({
      token: await startSession(user, req),
      user: { id: user._id, name: user.name, email: user.email, role: user.role, permissions: permissionsFor(user) },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
const verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({
      verifyTokenHash: hash(String(req.body.token)),
      verifyTokenExpires: { $gt: new Date() },
    });
    if (!user) return res.status(400).json({ message: "This link is invalid or expired." });
    user.isVerified = true;
    user.verifyTokenHash = undefined;
    user.verifyTokenExpires = undefined;
    await user.save();
    res.json({ message: "Email verified. You can sign in now." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
const resendVerification = async (req, res) => {
  try {
    const user = await User.findOne({ email: String(req.body.email) });
    const justSent = user?.verifyTokenExpires > Date.now() + DAY - 60000;
    if (user && user.isVerified === false && !justSent) await sendVerification(user);
    res.json({ message: "If that account needs verification, a new link has been sent." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not send the email" });
  }
};
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("name email createdAt role permissions");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, permissions: permissionsFor(user) } });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
module.exports = { register, login, getMe, verifyEmail, resendVerification };
