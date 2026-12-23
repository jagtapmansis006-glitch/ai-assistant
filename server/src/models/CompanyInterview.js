const mongoose = require("mongoose");

const turnSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, default: "" },
  level: { type: Number, required: true },
  score: Number,
  criteria: [{ _id: false, name: String, score: Number }],
  feedback: String,
  skipped: { type: Boolean, default: false },
  repeated: { type: Boolean, default: false },
});

module.exports = mongoose.model("CompanyInterview", new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  company: { type: String, required: true },
  role: { type: String, required: true },
  currentLevel: Number,
  turns: [turnSchema],
  status: { type: String, enum: ["active", "completed"], default: "active" },
  report: {
    overall: Number,
    passMark: Number,
    meetsStandard: Boolean,
    criteria: [{ _id: false, name: String, score: Number }],
    feedback: String,
  },
}, { timestamps: true }));
