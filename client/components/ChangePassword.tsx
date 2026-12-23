"use client";
import { useState } from "react";
import axiosInstance from "@/lib/axios";

export default function ChangePassword() {
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNext] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    setMessage("");
    try {
      const { data } = await axiosInstance.post("/api/auth/change-password", { currentPassword, newPassword });
      setMessage(data.message);
      setCurrent("");
      setNext("");
    } catch (e) {
      setMessage((e as { response?: { data?: { message?: string } } }).response?.data?.message || "Could not change the password.");
    }
    setBusy(false);
  };

  return (
    <section className="space-y-3">
      <h2 className="pt-6 text-xl font-bold">Change password</h2>
      <input type="password" autoComplete="current-password" aria-label="Current password" placeholder="Current password"
        value={currentPassword} onChange={(e) => setCurrent(e.target.value)} className="w-full rounded-lg border px-3 py-2" />
      <input type="password" autoComplete="new-password" aria-label="New password" placeholder="New password"
        value={newPassword} onChange={(e) => setNext(e.target.value)} className="w-full rounded-lg border px-3 py-2" />
      <button onClick={save} disabled={busy || !currentPassword || !newPassword}
        className="rounded-full bg-blue-600 px-6 py-2 text-white disabled:opacity-50">{busy ? "Saving..." : "Change password"}</button>
      {message && <p role="status" className="text-sm">{message}</p>}
    </section>
  );
}
