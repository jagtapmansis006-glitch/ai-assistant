const User = require("../models/User.js");
const { sendMail } = require("./mailer.js");
const { describe } = require("./sessions.js");

const record = async (user, req, status) => {
  const deviceId = String(req.body.deviceId || req.headers["user-agent"] || "unknown").slice(0, 200);
  const known = user.knownDevices || [];
  let alert;
  if (status === "Account locked") alert = "Account locked after repeated wrong passwords";
  if (status === "Password changed") alert = "Your password was changed";
  if (status === "Signed in") {
    if (user.failedLogins >= 3) alert = "Signed in after several failed attempts";
    else if (known.length && !known.includes(deviceId)) alert = "Sign-in from a new device";
  }
  const entry = {
    at: new Date(),
    device: describe(req.headers["user-agent"]),
    ip: String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0],
    status,
    alert,
  };
  const update = { $push: { loginHistory: { $each: [entry], $slice: -20 } } };
  if (status === "Signed in") update.$addToSet = { knownDevices: deviceId };
  await User.updateOne({ _id: user._id }, update);

  if (!alert) return;
  try {
    await sendMail(user.email, "Security alert: " + alert,
      "<p>" + alert + ".</p><p>Device: " + entry.device + "<br>IP: " + entry.ip.replace(/[<>&]/g, "") +
      "<br>Time: " + entry.at.toUTCString() + "</p><p>If this was not you, reset your password now.</p>");
  } catch (err) {
    console.error("Alert email failed:", err.message);
  }
};

module.exports = { record };
