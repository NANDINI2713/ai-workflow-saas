"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function HomePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleStart() {
    if (!email) return;
    setLoading(true);
    setError("");
    try {
      try {
        const res = await api.post("/credits/users", { email, name });
        localStorage.setItem("user_id", res.data.id);
        localStorage.setItem("user_email", res.data.email);
      } catch (e: any) {
        if (e?.response?.status === 400) {
          // User exists — fetch their data
          const res = await api.get(`/credits/login?email=${email}`);
          localStorage.setItem("user_id", res.data.id);
          localStorage.setItem("user_email", res.data.email);
        } else {
          throw e;
        }
      }
      router.push("/dashboard");
    } catch (e: any) {
      if (e?.response?.status === 400) {
        // User exists — fetch their ID
        const res = await api.get(`/credits/login?email=${email}`);
        localStorage.setItem("user_id", res.data.id);
        localStorage.setItem("user_email", res.data.email);
      } else {
        throw e;
      }
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <div className="text-4xl mb-3">⚡</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Workflow Builder</h1>
          <p className="text-gray-500">Chain LLM steps visually — no code required</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Your name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ada Lovelace"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            onClick={handleStart}
            disabled={loading || !email}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-medium transition-colors"
          >
            {loading ? "Starting..." : "Get started free →"}
          </button>
          <p className="text-center text-xs text-gray-400">100 free credits on signup. No credit card needed.</p>
        </div>
      </div>
    </main>
  );
}