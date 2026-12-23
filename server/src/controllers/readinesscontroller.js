const defaults = require("../config/readiness.js");
const { ResumeResult, SkillTest, Readiness, ReadinessConfig } = require("../models/Readiness.js");
const Interview = require("../models/Interview.js");
const Adaptive = require("../models/AdaptiveInterview.js");
const Company = require("../models/CompanyInterview.js");
const { ask } = require("./adaptivecontroller.js");

const TYPES = { fresher: "a fresher", internship: "an internship seeker", experienced: "an experienced candidate" };
const average = (list) => list.reduce((s, v) => s + v, 0) / (list.length || 1);
const askJson = async (prompt) => JSON.parse(await ask(prompt, { response_format: { type: "json_object" } }));
const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong, please retry" });
  }
};
const getConfig = async () => {
  const saved = await ReadinessConfig.findOne().lean();
  return Object.fromEntries(Object.keys(defaults).map((k) => [k, saved?.[k] ?? defaults[k]]));
};

// Every finished interview as a score out of 100, oldest first
const interviewScores = async (userId) => {
  const [chat, adaptive, company] = await Promise.all([
    Interview.find({ userId, isComplete: true }).lean(),
    Adaptive.find({ userId, status: "completed" }).lean(),
    Company.find({ userId, status: "completed" }).lean(),
  ]);
  return [
    ...chat.map((i) => ({ at: i.createdAt, score: i.score })),
    ...adaptive.map((i) => ({ at: i.createdAt, score: average(i.turns.map((t) => t.score || 0)) * 10 })),
    ...company.map((i) => ({ at: i.createdAt, score: i.report.overall * 10 })),
  ].sort((a, b) => new Date(a.at) - new Date(b.at)).map((i) => i.score);
};

const status = handle(async (req, res) => {
  const userId = req.userId;
  const [resume, test, scores, history] = await Promise.all([
    ResumeResult.findOne({ userId }).sort({ createdAt: -1 }).lean(),
    SkillTest.findOne({ userId, score: { $ne: null } }).sort({ createdAt: -1 }).lean(),
    interviewScores(userId),
    Readiness.find({ userId }).sort({ createdAt: -1 }).limit(20).lean(),
  ]);
  res.json({ has: { resume: !!resume, assessment: !!test, interviews: scores.length }, history });
});

const startTest = handle(async (req, res) => {
  const resume = await ResumeResult.findOne({ userId: req.userId }).sort({ createdAt: -1 }).lean();
  const skills = resume?.skills?.join(", ") || "programming basics, data structures, databases, web development";
  const data = await askJson('Write 8 multiple-choice skill questions on: ' + skills + '. Reply as JSON: {"questions":[{"question":"","options":["","","",""],"answer":0,"topic":""}]} where answer is the index of the correct option.');
  const questions = (data.questions || []).filter((q) => q.options?.length === 4 && [0, 1, 2, 3].includes(q.answer)).slice(0, 8);
  if (questions.length < 5) throw new Error("Too few questions");
  const test = await SkillTest.create({ userId: req.userId, questions });
  res.status(201).json({ testId: test._id, questions: questions.map(({ question, options }) => ({ question, options })) });
});

const submitTest = handle(async (req, res) => {
  const test = await SkillTest.findOne({ _id: String(req.params.id), userId: req.userId });
  if (!test || test.score != null) return res.status(404).json({ message: "Test not found or already submitted" });
  const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
  const wrong = test.questions.filter((q, i) => answers[i] !== q.answer);
  test.score = Math.round(((test.questions.length - wrong.length) / test.questions.length) * 100);
  test.wrongTopics = wrong.map((q) => q.topic);
  await test.save();
  res.json({ score: test.score, wrongTopics: test.wrongTopics });
});

const calculate = handle(async (req, res) => {
  const userId = req.userId;
  const type = req.body?.candidateType;
  if (!Object.hasOwn(TYPES, type)) return res.status(400).json({ message: "Choose a candidate type" });
  const [resume, test, scores, config] = await Promise.all([
    ResumeResult.findOne({ userId }).sort({ createdAt: -1 }).lean(),
    SkillTest.findOne({ userId, score: { $ne: null } }).sort({ createdAt: -1 }).lean(),
    interviewScores(userId),
    getConfig(),
  ]);
  const missing = [!resume && "a resume analysis", !test && "the skill test", !scores.length && "one finished interview"].filter(Boolean);
  if (missing.length) return res.status(400).json({ message: "First complete: " + missing.join(", ") });

  const parts = { interviews: Math.round(average(scores.slice(-10))), resume: resume.score, assessment: test.score };
  const total = config.interviews + config.resume + config.assessment;
  const score = Math.round((parts.interviews * config.interviews + parts.resume * config.resume + parts.assessment * config.assessment) / total);
  const half = Math.floor(scores.length / 2);
  const gain = scores.length >= 4 ? average(scores.slice(half)) - average(scores.slice(0, half)) : 0;
  const category = score >= config.readyScore ? "Placement Ready"
    : score >= config.potentialScore && gain >= config.potentialGain ? "High Potential Candidate"
    : "Needs Improvement";
  const previous = await Readiness.findOne({ userId }).sort({ createdAt: -1 }).lean();
  const advice = await askJson('You are a placement coach for ' + TYPES[type] + '. Skills: ' + resume.skills.join(", ") +
    '. Resume: ' + resume.summary + '. Scores out of 100: ' + JSON.stringify(parts) + '. Wrong test topics: ' + test.wrongTopics.join(", ") +
    '. Previous score: ' + (previous?.score ?? "none") + '. Give advice suited to ' + TYPES[type] +
    ' as JSON with short string arrays: weakAreas, communicationGaps, missingSkills, technologies, projects, certifications, interviewTopics.');
  const saved = await Readiness.create({ userId, candidateType: type, score, category, parts, advice });
  res.status(201).json({ result: saved });
});

const readConfig = handle(async (req, res) => res.json({ config: await getConfig() }));
const saveConfig = handle(async (req, res) => {
  const next = await getConfig();
  for (const key of Object.keys(defaults)) {
    if (req.body?.[key] === undefined) continue;
    const value = Number(req.body[key]);
    if (!(value >= 0 && value <= 100)) return res.status(400).json({ message: key + " must be from 0 to 100" });
    next[key] = value;
  }
  if (!(next.interviews + next.resume + next.assessment > 0)) return res.status(400).json({ message: "Weights cannot all be zero" });
  await ReadinessConfig.findOneAndUpdate({}, next, { upsert: true });
  res.json({ config: next });
});

module.exports = { status, startTest, submitTest, calculate, readConfig, saveConfig };
