const crypto = require("crypto");
const mongoose = require("mongoose");

// Counts are kept in the database because Vercel does not share memory between requests
const Hit = mongoose.model("RateLimit", new mongoose.Schema({
  _id: String,
  count: Number,
  expiresAt: { type: Date, expires: 0 },
}));

const limit = (name, max, minutes) => async (req, res, next) => {
  try {
    const ms = minutes * 60 * 1000;
    const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0];
    const key = crypto.createHash("sha256").update([name, ip, Math.floor(Date.now() / ms)].join("|")).digest("hex");
    const hit = await Hit.findOneAndUpdate(
      { _id: key },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + ms) } },
      { upsert: true, new: true }
    );
    if (hit.count > max)
      return res.status(429).json({ message: "Too many attempts. Please wait " + minutes + " minutes and try again." });
  } catch (err) {
    console.error("Rate limit check failed:", err.message);
  }
  next();
};

module.exports = { limit };
