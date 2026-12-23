"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import axiosInstance from "@/lib/axios";

type Result = { _id: string; score: number; category: string; candidateType: string; createdAt: string; parts: Record<string, number>; advice: Record<string, string[]> };
type Question = { question: string; options: string[] };
type ApiError = { response?: { data?: { message?: string } } };
const button = "rounded-lg bg-blue-600 px-5 py-2 font-medium text-white disabled:opacity-50";
const card = "space-y-3 rounded-2xl bg-white p-5 shadow";
const TITLES: Record<string, string> = { weakAreas: "Weak technical areas", communicationGaps: "Communication gaps", missingSkills: "Missing industry skills",
  technologies: "Technologies to learn", projects: "Projects to build", certifications: "Certifications", interviewTopics: "Interview topics",
  interviews: "Interviews weight", resume: "Resume weight", assessment: "Skill test weight", readyScore: "Placement Ready score",
  potentialScore: "High Potential minimum score", potentialGain: "High Potential improvement needed" };

export default function ReadinessPage() {
  const [has, setHas] = useState({ resume: false, assessment: false, interviews: 0 });
  const [history, setHistory] = useState<Result[]>([]);
  const [type, setType] = useState("fresher");
  const [testId, setTestId] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [config, setConfig] = useState<Record<string, number> | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(true);

  const load = async () => {
    const { data } = await axiosInstance.get("/api/readiness");
    setHas(data.has);
    setHistory(data.history);
  };
  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try { await task(); } catch (e) { setMessage((e as ApiError).response?.data?.message || "Something went wrong. Please try again."); }
    setBusy(false);
  };
  useEffect(() => {
    axiosInstance.get("/api/readiness")
      .then(({ data }) => { setHas(data.has); setHistory(data.history); })
      .catch(() => setMessage("Could not load your readiness data."))
      .finally(() => setBusy(false));
    // Only admins are allowed to read the rules; everyone else gets a 403
    axiosInstance.get("/api/readiness/config").then(({ data }) => setConfig(data.config)).catch(() => {});
  }, []);

  const startTest = () => run(async () => {
    const { data } = await axiosInstance.post("/api/readiness/test");
    setTestId(data.testId); setQuestions(data.questions); setAnswers([]);
  });
  const submitTest = () => run(async () => {
    const { data } = await axiosInstance.post(`/api/readiness/test/${testId}`, { answers });
    setQuestions([]);
    await load();
    setMessage(`Skill test score: ${data.score}/100`);
  });
  const calculate = () => run(async () => {
    await axiosInstance.post("/api/readiness/calculate", { candidateType: type });
    await load();
  });
  const saveConfig = () => run(async () => {
    const { data } = await axiosInstance.put("/api/readiness/config", config);
    setConfig(data.config);
    setMessage("Scoring rules saved.");
  });
  const latest = history[0];

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-900">
      <div className="mx-auto max-w-2xl space-y-4">
        <section className={card}>
          <h1 className="text-2xl font-bold">Placement readiness</h1>
          <p className="text-sm">{has.resume ? "✅" : "⬜"} Resume analysis {!has.resume && <Link href="/dashboard" className="text-blue-600 underline">Upload your resume</Link>}</p>
          <p className="text-sm">{has.assessment ? "✅" : "⬜"} Skill test</p>
          <p className="text-sm">{has.interviews ? "✅" : "⬜"} Finished interviews: {has.interviews}</p>
          <button onClick={startTest} disabled={busy} className={button}>{has.assessment ? "Retake skill test" : "Take skill test"}</button>
          <label className="block text-sm font-medium">I am
            <select value={type} onChange={(e) => setType(e.target.value)} className="mt-1 block w-full rounded-lg border bg-white px-3 py-2">
              <option value="fresher">A fresher</option>
              <option value="internship">Looking for an internship</option>
              <option value="experienced">An experienced candidate</option>
            </select>
          </label>
          <button onClick={calculate} disabled={busy} className={button}>{busy ? "Please wait..." : "Calculate my readiness"}</button>
          {message && <p role="status" className="text-sm font-medium">{message}</p>}
        </section>

        {questions.length > 0 && (
          <section className={card}>
            {questions.map((q, i) => (
              <fieldset key={i} className="space-y-1">
                <legend className="font-semibold">{i + 1}. {q.question}</legend>
                {q.options.map((option, n) => (
                  <label key={n} className="flex gap-2 text-sm">
                    <input type="radio" name={`q${i}`} checked={answers[i] === n}
                      onChange={() => setAnswers((a) => { const next = [...a]; next[i] = n; return next; })} />
                    {option}
                  </label>
                ))}
              </fieldset>
            ))}
            <button onClick={submitTest} disabled={busy || questions.some((_, i) => answers[i] === undefined)} className={button}>Submit test</button>
          </section>
        )}

        {latest && (
          <section className={card}>
            <h2 className="text-xl font-bold">{latest.score}/100: {latest.category}</h2>
            <p className="text-sm text-gray-500">Interviews {latest.parts.interviews}, resume {latest.parts.resume}, skill test {latest.parts.assessment}</p>
            {Object.entries(latest.advice || {}).map(([key, items]) => Array.isArray(items) && (
              <div key={key}>
                <h3 className="font-semibold">{TITLES[key] || key}</h3>
                <ul className="list-disc pl-5 text-sm">{items.map((item, i) => <li key={i}>{String(item)}</li>)}</ul>
              </div>
            ))}
            <h3 className="font-semibold">History</h3>
            {history.map((h) => (
              <div key={h._id} className="text-sm">
                <p>{new Date(h.createdAt).toLocaleDateString()}: {h.score} ({h.candidateType})</p>
                <div className="h-2 rounded bg-gray-200"><div className="h-2 rounded bg-blue-500" style={{ width: `${h.score}%` }} /></div>
              </div>
            ))}
          </section>
        )}

        {config && (
          <section className={card}>
            <h2 className="text-xl font-bold">Scoring rules (admin)</h2>
            {Object.entries(config).map(([key, value]) => (
              <label key={key} className="flex items-center justify-between gap-3 text-sm">{TITLES[key] || key}
                <input type="number" min={0} max={100} value={value} onChange={(e) => setConfig({ ...config, [key]: Number(e.target.value) })} className="w-24 rounded-lg border px-2 py-1" />
              </label>
            ))}
            <button onClick={saveConfig} disabled={busy} className={button}>Save rules</button>
          </section>
        )}
      </div>
    </main>
  );
}
