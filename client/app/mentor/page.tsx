"use client";
import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axios";
type Note = { _id: string; mentorName: string; text: string; createdAt: string };
type Student = { _id: string; name: string; email: string };
type Detail = { student: Student; results: { title: string; detail: string; date: string }[]; feedback: Note[] };
type ApiError = { response?: { data?: { message?: string } } };
export default function Mentor() {
  const [students, setStudents] = useState<Student[]>([]);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("Loading...");
  const fail = (e: unknown) => setMessage((e as ApiError).response?.data?.message || "Something went wrong.");
  useEffect(() => {
    axiosInstance.get("/api/mentor/students")
      .then(({ data }) => { setStudents(data.students); setMessage(""); })
      .catch(fail);
  }, []);
  const open = async (id: string) => {
    try {
      setDetail((await axiosInstance.get("/api/mentor/students/" + id)).data);
      setText(""); setMessage("");
    } catch (e) { fail(e); }
  };
  const send = async () => {
    if (!detail) return;
    try {
      await axiosInstance.post(`/api/mentor/students/${detail.student._id}/feedback`, { text });
      await open(detail.student._id);
      setMessage("Feedback saved.");
    } catch (e) { fail(e); }
  };
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-12">
      <h1 className="text-2xl font-bold">Mentor Dashboard</h1>
      <p>{message}</p>
      <div className="flex flex-wrap gap-2">
        {students.map((s) => (
          <button key={s._id} onClick={() => open(s._id)} className="rounded-full border px-4 py-1 text-sm">{s.name}</button>
        ))}
      </div>
      {detail && (
        <section className="space-y-3">
          <h2 className="break-all text-xl font-semibold">{detail.student.name} ({detail.student.email})</h2>
          {detail.results.length === 0 && <p>No interviews yet.</p>}
          {detail.results.map((r, i) => (
            <p key={i} className="rounded-lg border p-3 text-sm">{r.title} | {r.detail} | {new Date(r.date).toLocaleDateString()}</p>
          ))}
          <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={4}
            placeholder="Write feedback" className="w-full rounded-lg border p-3" />
          <button onClick={send} disabled={!text.trim()} className="rounded-full bg-blue-600 px-6 py-2 text-white disabled:opacity-50">Send feedback</button>
          {detail.feedback.map((f) => (
            <p key={f._id} className="rounded-lg bg-blue-50 p-3 text-sm text-gray-900">{f.text} - {f.mentorName}</p>
          ))}
        </section>
      )}
    </main>
  );
}
