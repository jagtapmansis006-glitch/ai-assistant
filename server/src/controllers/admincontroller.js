const User = require("../models/User.js");
const Setting = require("../models/Setting.js");
const Interview = require("../models/Interview.js");
const Adaptive = require("../models/AdaptiveInterview.js");
const { ROLES } = require("../config/roles.js");
const safe = (fn) => async (req, res) => {
  try { await fn(req, res); }
  catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
};
const overview = safe(async (req, res) => {
  const users = await User.find().select("name email role loginHistory").lean();
  const activity = users
    .flatMap((u) => (u.loginHistory || []).map((h) => ({ email: u.email, at: h.at, status: h.status, device: h.device })))
    .sort((a, b) => b.at - a.at).slice(0, 20);
  const settings = await Setting.findOne();
  res.json({
    users: users.map((u) => ({ id: u._id, name: u.name, email: u.email, role: u.role || "student" })),
    roles: Object.keys(ROLES),
    activity,
    interviews: (await Interview.countDocuments()) + (await Adaptive.countDocuments()),
    registrationOpen: settings?.registrationOpen !== false,
  });
});
const setRole = safe(async (req, res) => {
  const { role } = req.body;
  if (!Object.keys(ROLES).includes(role)) return res.status(400).json({ message: "Unknown role" });
  if (req.params.id === req.userId) return res.status(400).json({ message: "You cannot change your own role" });
  await User.updateOne({ _id: req.params.id }, { role });
  res.json({ message: "Role updated" });
});
const removeUser = safe(async (req, res) => {
  if (req.params.id === req.userId) return res.status(400).json({ message: "You cannot delete yourself" });
  await Interview.deleteMany({ userId: req.params.id });
  await Adaptive.deleteMany({ userId: req.params.id });
  await User.deleteOne({ _id: req.params.id });
  res.json({ message: "User deleted" });
});
const saveSettings = safe(async (req, res) => {
  await Setting.updateOne({}, { registrationOpen: Boolean(req.body.registrationOpen) }, { upsert: true });
  res.json({ message: "Settings saved" });
});
module.exports = { overview, setRole, removeUser, saveSettings };
