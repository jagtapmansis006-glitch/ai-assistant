const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User.js");

const MAX_DEVICES = 2;
const LIFE = 7 * 24 * 60 * 60 * 1000;

const describe = (ua = "") => {
  const os = /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS"
    : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "Unknown device";
  const browser = /Edg/.test(ua) ? "Edge" : /Chrome|CriOS/.test(ua) ? "Chrome"
    : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Safari/.test(ua) ? "Safari" : "Unknown browser";
  return browser + " on " + os;
};

// One session per browser, newest MAX_DEVICES kept
const startSession = async (user, req) => {
  const sid = crypto.randomUUID();
  const deviceId = String(req.body.deviceId || req.headers["user-agent"] || "unknown").slice(0, 200);
  const others = (user.sessions || []).filter(
    (s) => s.deviceId !== deviceId && s.createdAt > Date.now() - LIFE);
  const session = {
    sid,
    deviceId,
    device: describe(req.headers["user-agent"]),
    ip: String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0],
    createdAt: new Date(),
  };
  await User.updateOne({ _id: user._id }, { sessions: [...others, session].slice(-MAX_DEVICES) });
  return jwt.sign({ userId: user._id.toString(), sid }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

module.exports = { startSession, describe };
