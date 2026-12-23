"use client";
import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axios";
type Note = { _id: string; mentorName: string; text: string; createdAt: string };
export default function MyFeedback() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [message, setMessage] = useState("Loading...");
  useEffect(() => {
    axiosInstance.get("/api/mentor/feedback")
      .then(({ data }) => { setNotes(data.feedback); setMessage(data.feedback.length ? "" : "No feedback yet."); })
      .catch(() => setMessage("Could not load feedback. Please sign in again."));
  }, []);
  return (
    <main className="mx-auto max-w-xl space-y-4 px-4 py-12">
      <h1 className="text-2xl font-bold">Mentor Feedback</h1>
      <p>{message}</p>
      {notes.map((n) => (
        <div key={n._id} className="rounded-lg border p-4">
          <p>{n.text}</p>
          <p className="text-xs text-gray-500">{n.mentorName} | {new Date(n.createdAt).toLocaleString()}</p>
        </div>
      ))}
    </main>
  );
}
