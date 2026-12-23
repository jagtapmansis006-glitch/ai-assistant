const express = require("express");
const { protect } = require("../middleware/auth.js");
const { authorize } = require("../middleware/authorize.js");
const User = require("../models/User.js");
const Feedback = require("../models/Feedback.js");
const Interview = require("../models/Interview.js");
const Adaptive = require("../models/AdaptiveInterview.js");
const router = express.Router();
router.use(protect);
const isStudent = { role: { $in: ["student", null] } };
router.get("/feedback", authorize("report:own"), async (req, res) => {
  res.json({ feedback: await Feedback.find({ studentId: req.userId }).sort({ createdAt: -1 }) });
});
router.get("/students", authorize("students:review"), async (req, res) => {
  res.json({ students: await User.find(isStudent).select("name email") });
});
router.get("/students/:id", authorize("students:review"), async (req, res) => {
  const student = await User.findOne({ _id: req.params.id, ...isStudent }).select("name email");
  if (!student) return res.status(404).json({ message: "Student not found" });
  const normal = await Interview.find({ userId: student._id, isComplete: true });
  const adaptive = await Adaptive.find({ userId: student._id });
  const results = [
    ...normal.map((i) => ({ title: i.domain, detail: `Score ${i.score}%`, date: i.createdAt })),
    ...adaptive.map((s) => {
      const done = s.turns.filter((t) => t.skipped || typeof t.score === "number");
      const total = done.reduce((sum, t) => sum + (t.score || 0), 0);
      return {
        title: `Adaptive ${s.topic}`,
        detail: `${done.length} questions, average ${done.length ? (total / done.length).toFixed(1) : 0}/10`,
        date: s.createdAt,
      };
    }),
  ].sort((a, b) => b.date - a.date);
  const feedback = await Feedback.find({ studentId: student._id }).sort({ createdAt: -1 });
  res.json({ student, results, feedback });
});
router.post("/students/:id/feedback", authorize("feedback:write"), async (req, res) => {
  const text = String(req.body.text || "").trim();
  if (!text || text.length > 1000) return res.status(400).json({ message: "Write 1 to 1000 characters" });
  const student = await User.exists({ _id: req.params.id, ...isStudent });
  if (!student) return res.status(404).json({ message: "Student not found" });
  const mentor = await User.findById(req.userId).select("name");
  await Feedback.create({ studentId: req.params.id, mentorName: mentor.name, text });
  res.status(201).json({ message: "Feedback saved" });
});
module.exports = router;
