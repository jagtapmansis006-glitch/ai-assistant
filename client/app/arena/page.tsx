"use client";
import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axios";

type Question = { question: string; options: string[] };
type Stats = { points: number; title: string; badges: string[]; streak: number; bestStreak: number; completed: number; accuracy: number; history: { week: string; rank: number; players: number; points: number }[] };
type Row = { rank: number; name: string; points: number; you: boolean };
type ApiError = { response?: { data?: { message?: string } } };
const button = "rounded-lg bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-50";
const card = "space-y-3 rounded-2xl bg-white p-5 shadow";
const TYPES = [["hr", "HR"], ["technical", "Technical"], ["aptitude", "Aptitude"], ["domain", "Domain-Specific"]];

export default function ArenaPage() {
  const [frequency, setFrequency] = useState("daily");
  const [range, setRange] = useState("week");
  const [id, setId] = useState("");
  const [topic, setTopic] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [correct, setCorrect] = useState<number[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [top, setTop] = useState<Row[]>([]);
  const [you, setYou] = useState<{ rank: number; points: number } | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([axiosInstance.get("/api/arena/me"), axiosInstance.get("/api/arena/leaderboard?range=" + range)])
      .then(([mine, board]) => { setStats(mine.data); setTop(board.data.top); setYou(board.data.you); })
      .catch(() => setMessage("Could not load the arena."));
  }, [range, version]);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try { await task(); } catch (e) { setMessage((e as ApiError).response?.data?.message || "Something went wrong. Please try again."); }
    setBusy(false);
  };
  const open = (type: string) => run(async () => {
    setQuestions([]); setCorrect([]); setAnswers([]);
    const { data } = await axiosInstance.get("/api/arena/challenge/" + frequency + "/" + type);
    if (data.done) return setMessage("Already attempted. Your score: " + data.score + "/" + data.total);
    setId(data.challengeId); setTopic(data.topic); setQuestions(data.questions);
  });
  const submit = () => run(async () => {
    const { data } = await axiosInstance.post("/api/arena/submit/" + id, { answers });
    setCorrect(data.correct);
    setMessage("You scored " + data.score + "/" + data.total + " and earned " + data.points + " points.");
    setVersion((v) => v + 1);
  });
  const answered = questions.filter((_, i) => answers[i] !== undefined).length;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-900">
      <div className="mx-auto max-w-2xl space-y-4">
        <section className={card}>
          <h1 className="text-2xl font-bold">Peer challenge arena</h1>
          <select aria-label="Challenge frequency" value={frequency} onChange={(e) => { setFrequency(e.target.value); setQuestions([]); setMessage(""); }} className="w-full rounded-lg border bg-white px-3 py-2">
            <option value="daily">Daily challenge (5 questions)</option>
            <option value="weekly">Weekly challenge (10 questions)</option>
          </select>
          <div className="flex flex-wrap gap-2">
            {TYPES.map(([type, label]) => <button key={type} onClick={() => open(type)} disabled={busy} className={button}>{label}</button>)}
          </div>
          {busy && <p className="text-sm">Please wait...</p>}
          {message && <p role="status" className="text-sm font-medium">{message}</p>}
        </section>

        {questions.length > 0 && (
          <section className={card}>
            <p className="text-sm text-gray-600">Topic: {topic}</p>
            {questions.map((q, i) => (
              <fieldset key={i} className="space-y-1">
                <legend className="font-medium">{i + 1}. {q.question}</legend>
                {q.options.map((option, j) => (
                  <label key={j} className={"flex gap-2 text-sm " + (correct[i] === j ? "font-semibold text-green-700" : correct.length && answers[i] === j ? "text-red-700" : "")}>
                    <input type="radio" name={"q" + i} checked={answers[i] === j} disabled={correct.length > 0} onChange={() => setAnswers((a) => { const next = [...a]; next[i] = j; return next; })} />
                    {option}
                  </label>
                ))}
              </fieldset>
            ))}
            {!correct.length && <button onClick={submit} disabled={busy || answered < questions.length} className={button}>Submit ({answered}/{questions.length})</button>}
          </section>
        )}

        {stats && (
          <section className={card}>
            <h2 className="text-lg font-semibold">Your progress</h2>
            <p>Rank title: <b>{stats.title}</b> · {stats.points} points</p>
            <p className="text-sm">Streak: {stats.streak} day(s), best {stats.bestStreak} · Completed: {stats.completed} · Accuracy: {stats.accuracy}%</p>
            <p className="text-sm">Badges: {stats.badges.join(", ") || "none yet"}</p>
            <h3 className="font-medium">Ranking history</h3>
            {stats.history.map((h) => <p key={h.week} className="text-sm">Week of {h.week}: rank {h.rank} of {h.players}, {h.points} points</p>)}
            {!stats.history.length && <p className="text-sm">No challenges completed yet.</p>}
          </section>
        )}

        <section className={card}>
          <h2 className="text-lg font-semibold">Leaderboard</h2>
          <select aria-label="Leaderboard range" value={range} onChange={(e) => setRange(e.target.value)} className="w-full rounded-lg border bg-white px-3 py-2">
            <option value="week">This week</option>
            <option value="all">All time</option>
          </select>
          {top.map((r, i) => <p key={i} className={"flex justify-between gap-3 text-sm " + (r.you ? "font-bold" : "")}><span className="break-all">{r.rank}. {r.name}{r.you ? " (you)" : ""}</span><span>{r.points}</span></p>)}
          {!top.length && <p className="text-sm">No entries yet.</p>}
          {you && <p className="text-sm">Your rank: {you.rank}</p>}
        </section>
      </div>
    </main>
  );
}
