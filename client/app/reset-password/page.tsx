"use client";
import Link from "next/link";
import { useState } from "react";
import axiosInstance from "@/lib/axios";
export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const reset = async () => {
    setBusy(true);
    try {
      const token = new URLSearchParams(window.location.search).get("token");
      const { data } = await axiosInstance.post("/api/auth/reset-password", { token, password });
      setMessage(data.message);
    } catch (error) {
      setBusy(false); setMessage((error as { response?: { data?: { message?: string } } }).response?.data?.message || "Reset failed.");
    }
  };
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">Set a new password</h1>
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" className="w-full rounded-lg border p-3" />
      <p className="text-xs text-gray-500">8+ characters with uppercase, lowercase, number and symbol</p>
      <button onClick={reset} disabled={!password || busy} className="rounded-full bg-blue-600 px-6 py-2 text-white disabled:opacity-50">Change password</button>
      <p>{message}</p>
      <Link href="/login" className="block text-blue-600 underline">Go to Sign In</Link>
    </main>
  );
}
