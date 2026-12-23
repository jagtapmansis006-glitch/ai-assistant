const bcrypt = require("bcryptjs");
const User = require("../models/User.js");
const { checkPassword } = require("../config/security.js");
const { record } = require("../utils/securitylog.js");

const changePassword = async (req, res) => {
  try {
    const current = String(req.body.currentPassword || "");
    const password = String(req.body.newPassword || "");
    const user = await User.findById(req.userId);
    // 400, not 401: a 401 would sign the user out in the browser
    if (!user || !(await user.comparePassword(current)))
      return res.status(400).json({ message: "Current password is wrong." });
    const weak = checkPassword(password);
    if (weak) return res.status(400).json({ message: weak });
    const previous = [user.password, ...(user.passwordHistory || [])];
    for (const old of previous) {
      if (await bcrypt.compare(password, old))
        return res.status(400).json({ message: "You cannot reuse any of your last 3 passwords." });
    }
    user.passwordHistory = previous.slice(0, 2);
    user.passwordChangedAt = new Date();
    user.password = password;
    user.sessions = user.sessions.filter((s) => s.sid === req.sid);
    await user.save();
    await record(user, req, "Password changed");
    res.json({ message: "Password changed. Your other devices were signed out." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { changePassword };
