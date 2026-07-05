"use client";

import { useState } from "react";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post("/api/auth/forgot-password", { email });
      setStatus("If the email exists, a reset link has been sent.");
    } catch {
      setStatus("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold">Reset your password</h1>
      <p className="mt-1 text-sm text-gray-500">Enter your email and we&apos;ll send you a reset link.</p>
      <form onSubmit={submit} className="card mt-6 space-y-4 p-6">
        <label className="block text-sm font-medium">
          Email
          <input className="input mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {status && <p className="text-sm text-brand-600">{status}</p>}
        <button className="btn-primary w-full">Send reset link</button>
      </form>
    </div>
  );
}
