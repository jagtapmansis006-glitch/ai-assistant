"use client";
import Link from "next/link";
import { useState } from "react";
import axiosInstance from "@/lib/axios";
export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const send = async () => {
    setMessage("Sending...");
    try {
      const { data } = await axiosInstance.post("/api/auth/forgot-password", { email });
      setMessage(data.message);
    } catch {
      setMessage("Something went wrong. Please try again.");
    }
  };
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">Forgot password</h1>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-lg border p-3" />
      <button onClick={send} disabled={!email} className="rounded-full bg-blue-600 px-6 py-2 text-white disabled:opacity-50">Send reset link</button>
      <p>{message}</p>
      <Link href="/login" className="block text-blue-600 underline">Back to Sign In</Link>
    </main>
  );
}
