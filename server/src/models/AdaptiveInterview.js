const mongoose = require("mongoose");

const turnSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, default: "" },
  level: { type: Number, min: 1, max: 3, required: true },
  score: { type: Number, min: 0, max: 10 },
  feedback: String,
  skipped: { type: Boolean, default: false },
  repeated: { type: Boolean, default: false },
});

const interviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    topic: { type: String, required: true },
    currentLevel: { type: Number, min: 1, max: 3, default: 2 },
    turns: [turnSchema],
    status: { type: String, enum: ["active", "completed"], default: "active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AdaptiveInterview", interviewSchema);
