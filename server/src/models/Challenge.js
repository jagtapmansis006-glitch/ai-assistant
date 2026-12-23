const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const challenge = new Schema({
  key: { type: String, unique: true },
  frequency: String,
  type: String,
  topic: String,
  period: String,
  questions: [{ _id: false, question: String, options: [String], answer: Number, topic: String }],
}, { timestamps: true });

const attempt = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  challengeId: { type: Schema.Types.ObjectId, ref: "Challenge", required: true },
  frequency: String,
  type: String,
  period: String,
  score: Number,
  total: Number,
  points: Number,
}, { timestamps: true });
attempt.index({ userId: 1, challengeId: 1 }, { unique: true });

module.exports = { Challenge: model("Challenge", challenge), Attempt: model("Attempt", attempt) };
