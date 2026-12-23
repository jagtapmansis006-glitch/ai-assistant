const mongoose = require("mongoose");
const { Schema, model } = mongoose;
const userId = { type: Schema.Types.ObjectId, ref: "User", required: true };
const make = (name, fields) => model(name, new Schema(fields, { timestamps: true }));

module.exports = {
  ResumeResult: make("ResumeResult", { userId, score: Number, summary: String, skills: [String], experienceLevel: String }),
  SkillTest: make("SkillTest", { userId, questions: [{ _id: false, question: String, options: [String], answer: Number, topic: String }], score: Number, wrongTopics: [String] }),
  Readiness: make("Readiness", { userId, candidateType: String, score: Number, category: String, parts: Object, advice: Object }),
  ReadinessConfig: make("ReadinessConfig", { interviews: Number, resume: Number, assessment: Number, readyScore: Number, potentialScore: Number, potentialGain: Number }),
};
