"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axios";
import { useAuth } from "@/hooks/useAuth";

type Session = { sid: string; device: string; ip: string; createdAt: string; current: boolean };

export default function Sessions() {
  const { logout } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [message, setMessage] = useState("Loading...");

  const load = async () => {
    try {
      const { data } = await axiosInstance.get("/api/auth/sessions");
      setSessions(data.sessions);
      setMessage("");
    } catch {
      setMessage("Could not load sessions. Please sign in again.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const end = async (session: Session) => {
    if (session.current) return logout();
    try {
      await axiosInstance.delete("/api/auth/sessions/" + session.sid);
      await load();
    } catch {
      setMessage("Could not sign out that device.");
    }
  };

  return (
    <main className="mx-auto max-w-xl space-y-4 px-4 py-12">
      <h1 className="text-2xl font-bold">Active sessions</h1>
      <p className="text-sm text-gray-500">You can be signed in on 2 devices. A third sign-in ends the oldest one.</p>
      <p>{message}</p>
      {sessions.map((s) => (
        <div key={s.sid} className="flex items-center justify-between gap-3 rounded-lg border p-4">
          <div>
            <p className="font-semibold">{s.device}{s.current ? " (this device)" : ""}</p>
            <p className="text-xs text-gray-500">Signed in {new Date(s.createdAt).toLocaleString()} | IP {s.ip}</p>
          </div>
          <button onClick={() => end(s)} className="rounded-full border px-4 py-1 text-sm text-red-600">Sign out</button>
        </div>
      ))}
      <Link href="/dashboard" className="block text-blue-600 underline">Back to Dashboard</Link>
    </main>
  );
}
