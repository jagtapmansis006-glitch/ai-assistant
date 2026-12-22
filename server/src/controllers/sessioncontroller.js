const User = require("../models/User.js");

const listSessions = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("sessions loginHistory");
    res.json({
      history: [...user.loginHistory].reverse(),
      sessions: user.sessions.map((s) => ({
        sid: s.sid, device: s.device, ip: s.ip, createdAt: s.createdAt, current: s.sid === req.sid,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const endSession = async (req, res) => {
  try {
    await User.updateOne({ _id: req.userId }, { $pull: { sessions: { sid: String(req.params.sid) } } });
    res.json({ message: "Signed out" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { listSessions, endSession };
