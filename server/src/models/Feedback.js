const mongoose = require("mongoose");
module.exports = mongoose.model("Feedback", new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  mentorName: String,
  text: { type: String, required: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now },
}));
