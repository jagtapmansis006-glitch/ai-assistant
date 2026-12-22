"use client";
import { useState } from "react";
const BASE = process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === "development" ? "http://localhost:5000" : "");
const TOPICS = ["React", "JavaScript", "Node.js", "Python", "Database Design", "System Design"];
const NAMES = ["", "Easy", "Medium", "Hard"];
type Turn = { question: string; level: number; score?: number; feedback?: string; skipped: boolean; repeated: boolean };
async function call(path: string, body?: object) {
  const res = await fetch(BASE + "/api/adaptive" + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("token") },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) window.location.href = "/login";
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}
export default function AdaptivePage() {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [id, setId] = useState("");
  const [question, setQuestion] = useState("");
  const [level, setLevel] = useState(2);
  const [count, setCount] = useState(1);
  const [answer, setAnswer] = useState("");
  const [last, setLast] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await task(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };
  const start = () => run(async () => {
    const d = await call("/start", { topic });
    setId(d.sessionId); setQuestion(d.question); setLevel(d.level);
    setCount(1); setTurns([]); setLast("");
  });
  const send = (skip: boolean) => run(async () => {
    const d = await call("/answer", { sessionId: id, answer, skip });
    setLast(skip ? "Question skipped." : `Score ${d.score}/10. ${d.feedback}`);
    setAnswer("");
    if (d.isComplete) {
      const r = await call("/" + id);
      setTurns(r.session.turns);
      setQuestion("");
    } else {
      setQuestion(d.question); setLevel(d.level); setCount((c) => c + 1);
    }
  });
  const scored = turns.filter((t) => !t.skipped);
  const average = scored.length ? scored.reduce((s, t) => s + (t.score || 0), 0) / scored.length : 0;
  const overall = turns.length ? scored.reduce((s, t) => s + (t.score || 0), 0) / turns.length : 0; const list = (items: Turn[]) => items.length
    ? items.map((t, i) => <li key={i}>{t.question}</li>)
    : <li>None</li>;
  const button = "rounded-lg px-5 py-2 font-medium disabled:opacity-50";
  return (
    <main className="min-h-screen bg-gray-50 px-4 pb-10 pt-28 text-gray-900">
      <div className="mx-auto max-w-2xl space-y-4 rounded-2xl bg-white p-5 shadow">
        <h1 className="text-2xl font-bold">Adaptive Interview</h1>
        {error && <p className="text-red-600">{error}</p>}
        {!question && (
          <div className="flex flex-wrap gap-3">
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className="rounded-lg border px-3 py-2">
              {TOPICS.map((t) => <option key={t}>{t}</option>)}
            </select>
            <button onClick={start} disabled={busy} className={`${button} bg-blue-600 text-white`}>
              {busy ? "Starting..." : "Start Interview"}
            </button>
          </div>
        )}
        {question && (
          <>
            <p className="text-sm text-gray-500">Question {count} of 8 | Level: {NAMES[level]}</p>
            {last && <p className="rounded-lg bg-blue-50 p-3 text-sm">{last}</p>}
            <p className="font-semibold">{question}</p>
            <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={6}
              placeholder="Type your answer" className="w-full rounded-lg border p-3" />
            <div className="flex gap-3">
              <button onClick={() => send(false)} disabled={busy || !answer.trim()} className={`${button} bg-blue-600 text-white`}>
                {busy ? "Please wait..." : "Submit"}
              </button>
              <button onClick={() => send(true)} disabled={busy} className={`${button} border`}>Skip</button>
            </div>
          </>
        )}
        {turns.length > 0 && !question && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold">Final Report</h2>
            <p>Overall: {overall.toFixed(1)}/10 | Answered average: {average.toFixed(1)}/10 | Answered: {scored.length} | Skipped: {turns.length - scored.length}</p>
            <p>{overall >= 7 ? "Strong performance. Practise advanced problems next."
              : overall >= 4 ? "Good base. Add more depth and examples."
              : "Revise the fundamentals, then try again."}</p>
            <h3 className="font-semibold">Difficulty progress</h3>
            <div className="flex items-end gap-2">
              {turns.map((t, i) => (
                <div key={i} className="flex-1 text-center text-xs">
                  <div className="rounded-t bg-blue-500" style={{ height: t.level * 32 }} />
                  Q{i + 1}<br />{NAMES[t.level]}
                </div>
              ))}
            </div>
            <h3 className="font-semibold">Strong areas</h3>
            <ul className="list-disc pl-5 text-sm">{list(scored.filter((t) => (t.score || 0) >= 7))}</ul>
            <h3 className="font-semibold">Weak or skipped areas</h3>
            <ul className="list-disc pl-5 text-sm">{list(turns.filter((t) => t.skipped || (t.score || 0) < 4))}</ul>
            <h3 className="font-semibold">All questions</h3>
            {turns.map((t, i) => (
              <div key={i} className="rounded-lg border p-3 text-sm">
                <p className="font-medium">{i + 1}. {t.question}</p>
                <p>{t.skipped ? "Skipped" : `Score ${t.score}/10${t.repeated ? " (repeated answer)" : ""}. ${t.feedback}`}</p>
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
