const { Challenge, Attempt } = require("../models/Challenge.js");
const User = require("../models/User.js");
const { ask } = require("./adaptivecontroller.js");

const TYPES = { hr: "HR (workplace situations)", technical: "Technical (programming and CS fundamentals)", aptitude: "Aptitude (maths and logical reasoning)", domain: "Domain-Specific" };
const DOMAINS = ["web development", "databases", "data structures", "cloud computing", "AI and machine learning"];
const COUNT = { daily: 5, weekly: 10 };

// Dates follow Indian time. A week starts on Monday.
const day = (d = new Date()) => new Date(new Date(d).getTime() + 19800000).toISOString().slice(0, 10);
const addDays = (s, n) => new Date(Date.parse(s) + n * 86400000).toISOString().slice(0, 10);
const week = (d) => { const s = day(d); return addDays(s, -((new Date(s).getUTCDay() + 6) % 7)); };

const handle = (fn) => async (req, res) => {
  try { await fn(req, res); }
  catch (err) { console.error(err); res.status(500).json({ message: "Something went wrong, please retry" }); }
};

const getChallenge = async (frequency, type) => {
  const period = frequency === "daily" ? day() : week();
  const key = [frequency, type, period].join(":");
  const found = await Challenge.findOne({ key }).lean();
  if (found) return found;
  const topic = type === "domain" ? DOMAINS[Math.floor(Date.parse(period) / (frequency === "daily" ? 86400000 : 604800000)) % DOMAINS.length] : TYPES[type];
  const n = COUNT[frequency];
  const text = await ask("Write " + n + " multiple-choice questions for a placement practice challenge on " + topic + ". Each has exactly one correct option. Reply as JSON: " + '{"questions":[{"question":"","options":["","","",""],"answer":0,"topic":""}]} where answer is the index of the correct option.', { response_format: { type: "json_object" } });
  const questions = (JSON.parse(text).questions || []).filter((q) => q.question && q.options?.length === 4 && [0, 1, 2, 3].includes(q.answer)).slice(0, n);
  if (questions.length < n - 1) throw new Error("Too few questions");
  try { return (await Challenge.create({ key, frequency, type, topic, period, questions })).toObject(); }
  catch (err) {
    if (err.code === 11000) return Challenge.findOne({ key }).lean(); // someone else created it first
    throw err;
  }
};

const open = handle(async (req, res) => {
  const { frequency, type } = req.params;
  if (!Object.hasOwn(COUNT, frequency) || !Object.hasOwn(TYPES, type)) return res.status(400).json({ message: "Unknown challenge" });
  const c = await getChallenge(frequency, type);
  const done = await Attempt.findOne({ userId: req.userId, challengeId: c._id }).lean();
  if (done) return res.json({ done: true, score: done.score, total: done.total });
  res.json({ challengeId: c._id, topic: c.topic, questions: c.questions.map(({ question, options }) => ({ question, options })) });
});

const submit = handle(async (req, res) => {
  const c = await Challenge.findById(String(req.params.id)).lean();
  if (!c || c.period !== (c.frequency === "daily" ? day() : week())) return res.status(404).json({ message: "This challenge has closed" });
  const answers = req.body.answers;
  if (!Array.isArray(answers) || answers.length !== c.questions.length) return res.status(400).json({ message: "Send one answer per question" });
  const score = c.questions.filter((q, i) => answers[i] === q.answer).length;
  try {
    await Attempt.create({ userId: req.userId, challengeId: c._id, frequency: c.frequency, type: c.type, period: c.period, score, total: c.questions.length, points: score * 10 });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "You already attempted this challenge" });
    throw err;
  }
  res.status(201).json({ score, total: c.questions.length, points: score * 10, correct: c.questions.map((q) => q.answer) });
});

// Highest points first; equal points share a rank
const rank = (attempts) => {
  const totals = {};
  for (const a of attempts) totals[String(a.userId)] = (totals[String(a.userId)] || 0) + a.points;
  const rows = Object.entries(totals).map(([id, points]) => ({ id, points })).sort((a, b) => b.points - a.points);
  rows.forEach((r, i) => { r.rank = i && rows[i - 1].points === r.points ? rows[i - 1].rank : i + 1; });
  return rows;
};

const leaderboard = handle(async (req, res) => {
  const all = req.query.range === "all";
  // The weekly board counts everything submitted since Monday
  const attempts = (await Attempt.find().select("userId points createdAt").lean()).filter((a) => all || week(a.createdAt) === week());
  const rows = rank(attempts);
  const top = rows.slice(0, 20);
  const mine = rows.find((r) => r.id === req.userId);
  const users = await User.find({ _id: { $in: top.map((r) => r.id) } }).select("name").lean();
  const names = Object.fromEntries(users.map((u) => [String(u._id), u.name]));
  res.json({
    top: top.map((r) => ({ rank: r.rank, name: names[r.id] || "Former user", points: r.points, you: r.id === req.userId })),
    you: mine ? { rank: mine.rank, points: mine.points } : null,
  });
});

const me = handle(async (req, res) => {
  const attempts = await Attempt.find().select("userId points score total type createdAt").lean();
  const mine = attempts.filter((a) => String(a.userId) === req.userId);
  const days = [...new Set(mine.map((a) => day(a.createdAt)))].sort();
  let best = 0, run = 0;
  days.forEach((d, i) => { run = i && addDays(days[i - 1], 1) === d ? run + 1 : 1; best = Math.max(best, run); });
  const last = days.at(-1);
  const streak = last === day() || last === addDays(day(), -1) ? run : 0;
  const points = mine.reduce((s, a) => s + a.points, 0);
  const badges = [
    mine.length >= 1 && "First Challenge",
    mine.length >= 10 && "Ten Challenges",
    mine.some((a) => a.score === a.total) && "Perfect Score",
    best >= 3 && "3-Day Streak",
    best >= 7 && "7-Day Streak",
    new Set(mine.map((a) => a.type)).size === 4 && "All-Rounder",
  ].filter(Boolean);
  const title = points >= 1000 ? "Champion" : points >= 500 ? "Expert" : points >= 200 ? "Challenger" : "Beginner";
  const history = [...new Set(mine.map((a) => week(a.createdAt)))].sort().reverse().slice(0, 8).map((w) => {
    const rows = rank(attempts.filter((a) => week(a.createdAt) === w));
    const r = rows.find((x) => x.id === req.userId);
    return { week: w, rank: r.rank, players: rows.length, points: r.points };
  });
  const correct = mine.reduce((s, a) => s + a.score, 0);
  const asked = mine.reduce((s, a) => s + a.total, 0);
  res.json({ points, title, badges, streak, bestStreak: best, completed: mine.length, accuracy: asked ? Math.round((correct / asked) * 100) : 0, history });
});

module.exports = { open, submit, leaderboard, me };
