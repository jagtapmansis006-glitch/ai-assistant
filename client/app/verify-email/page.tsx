"use client";
import Link from "next/link";
import { useState } from "react";
import axiosInstance from "@/lib/axios";
export default function VerifyEmail() {
  const [message, setMessage] = useState("");
  const verify = async () => {
    setMessage("Verifying...");
    try {
      const token = new URLSearchParams(window.location.search).get("token");
      const { data } = await axiosInstance.post("/api/auth/verify-email", { token });
      setMessage(data.message);
    } catch {
      setMessage("This link is invalid or expired.");
    }
  };
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">Verify your email</h1>
      <button onClick={verify} className="rounded-full bg-blue-600 px-6 py-2 text-white">Verify my email</button>
      <p>{message}</p>
      <Link href="/login" className="block text-blue-600 underline">Go to Sign In</Link>
    </main>
  );
}
