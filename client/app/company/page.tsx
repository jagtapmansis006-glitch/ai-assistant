"use client";
import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axios";

type Company = { id: string; name: string; type: string; style: string; topics: string; passMark: number };
type Report = { overall: number; passMark: number; meetsStandard: boolean; criteria: { name: string; score: number }[]; feedback: string };
type ApiError = { response?: { data?: { message?: string } } };
const NAMES = ["", "Easy", "Medium", "Hard"];
const button = "rounded-lg px-5 py-2 font-medium disabled:opacity-50";

export default function CompanyPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Software Developer");
  const [id, setId] = useState("");
  const [question, setQuestion] = useState("");
  const [level, setLevel] = useState(2);
  const [count, setCount] = useState(1);
  const [total, setTotal] = useState(6);
  const [answer, setAnswer] = useState("");
  const [last, setLast] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const fail = (e: unknown) => setError((e as ApiError).response?.data?.message || "Something went wrong. Please try again.");

  useEffect(() => {
    axiosInstance.get("/api/company/list")
      .then(({ data }) => setCompanies(data.companies))
      .catch(fail)
      .finally(() => setBusy(false));
  }, []);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await task(); } catch (e) { fail(e); }
    setBusy(false);
  };
  const start = () => run(async () => {
    const { data } = await axiosInstance.post("/api/company/start", { company, role });
    setId(data.sessionId); setQuestion(data.question); setLevel(data.level); setTotal(data.total);
    setCount(1); setAnswer(""); setLast(""); setReport(null);
  });
  const send = (skip: boolean) => run(async () => {
    const { data } = await axiosInstance.post("/api/company/answer", { sessionId: id, answer, skip });
    setLast(skip ? "Question skipped." : `Score ${data.score}/10. ${data.feedback}`);
    setAnswer("");
    if (data.isComplete) { setReport(data.report); setQuestion(""); }
    else { setQuestion(data.question); setLevel(data.level); setCount((c) => c + 1); }
  });
  const selected = companies.find((c) => c.id === company);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-900">
      <div className="mx-auto max-w-2xl space-y-4 rounded-2xl bg-white p-5 shadow">
        <h1 className="text-2xl font-bold">{selected && (question || report) ? `${selected.name} practice interview` : "Company interview"}</h1>
        <p className="text-sm text-gray-500">Practice simulations only. These are not official company processes.</p>
        {error && <p role="alert" className="text-red-600">{error}</p>}

        {!question && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {companies.map((c) => (
                <button key={c.id} onClick={() => { setCompany(c.id); setReport(null); }} aria-pressed={company === c.id}
                  className={`rounded-lg border p-3 text-left ${company === c.id ? "border-blue-600 bg-blue-50" : ""}`}>
                  <span className="block font-semibold">{c.name}</span>
                  <span className="block text-xs text-gray-500">{c.type} company, pass mark {c.passMark}/10</span>
                  <span className="mt-1 block text-sm">{c.topics}</span>
                </button>
              ))}
            </div>
            <label className="block text-sm font-medium">Role
              <input value={role} onChange={(e) => setRole(e.target.value)} maxLength={60} className="mt-1 w-full rounded-lg border px-3 py-2" />
            </label>
            <button onClick={start} disabled={busy || !company || !role.trim()} className={`${button} bg-blue-600 text-white`}>
              {busy ? "Please wait..." : "Start interview"}
            </button>
          </>
        )}

        {question && (
          <>
            <p className="text-sm text-gray-500">Question {count} of {total}, level: {NAMES[level]}</p>
            {last && <p className="rounded-lg bg-blue-50 p-3 text-sm">{last}</p>}
            <p className="font-semibold">{question}</p>
            <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={6} maxLength={3000}
              aria-label="Your answer" placeholder="Type your answer" className="w-full rounded-lg border p-3" />
            <div className="flex gap-3">
              <button onClick={() => send(false)} disabled={busy || !answer.trim()} className={`${button} bg-blue-600 text-white`}>
                {busy ? "Please wait..." : "Submit answer"}
              </button>
              <button onClick={() => send(true)} disabled={busy} className={`${button} border`}>Skip</button>
            </div>
          </>
        )}

        {report && !question && (
          <section className="space-y-3 border-t pt-4">
            <h2 className={`text-xl font-bold ${report.meetsStandard ? "text-green-700" : "text-amber-700"}`}>
              {report.meetsStandard ? "Meets standard" : "Not yet"}
            </h2>
            <p>Overall {report.overall}/10. Needed {report.passMark}/10.</p>
            {report.criteria.map((c) => (
              <div key={c.name} className="text-sm">
                <p>{c.name}: {c.score}/10</p>
                <div className="h-2 rounded bg-gray-200"><div className="h-2 rounded bg-blue-500" style={{ width: `${c.score * 10}%` }} /></div>
              </div>
            ))}
            <p className="whitespace-pre-line text-sm">{report.feedback}</p>
          </section>
        )}
      </div>
    </main>
  );
}
