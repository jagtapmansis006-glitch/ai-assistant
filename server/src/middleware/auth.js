const jwt = require("jsonwebtoken");
const User = require("../models/User.js");

const protect = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  let decoded;
  try {
    decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const active = decoded.sid && (await User.exists({ _id: decoded.userId, "sessions.sid": decoded.sid }));
    if (!active) return res.status(401).json({ message: "Session ended. Please sign in again." });
    req.userId = decoded.userId;
    req.sid = decoded.sid;
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { protect };
