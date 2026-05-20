"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import CreditBadge from "@/components/CreditBadge";
import { Plus, Zap, Trash2, ArrowRight } from "lucide-react";

interface Workflow {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState("");

  useEffect(() => {
    const uid = localStorage.getItem("user_id") || "";
    setUserId(uid);
    if (!uid) { router.push("/"); return; }
    fetchWorkflows(uid);
  }, []);

  async function fetchWorkflows(uid: string) {
    try {
      const res = await api.get(`/workflows/?user_id=${uid}`);
      setWorkflows(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function createWorkflow() {
    try {
      const res = await api.post("/workflows/", {
        user_id: userId,
        name: "New Workflow",
        description: "",
        nodes: [
          { id: "input-1", type: "default", position: { x: 100, y: 150 }, data: { label: "Input", type: "input", order: 0 } },
          { id: "llm-1", type: "default", position: { x: 350, y: 150 }, data: { label: "LLM Step", type: "llm", provider: "openai", model: "gpt-4o-mini", systemPrompt: "You are a helpful assistant.", order: 1 } },
          { id: "output-1", type: "default", position: { x: 600, y: 150 }, data: { label: "Output", type: "output", order: 2 } },
        ],
        edges: [
          { id: "e1-2", source: "input-1", target: "llm-1" },
          { id: "e2-3", source: "llm-1", target: "output-1" },
        ],
      });
      router.push(`/workflow/${res.data.id}`);
    } catch (e) { console.error(e); }
  }

  async function deleteWorkflow(id: string) {
    try {
      const uid = localStorage.getItem("user_id") || "";
      console.log("Deleting with user_id:", uid, "workflow_id:", id);
      await api.delete(`/workflows/${id}?user_id=${uid}`);
      setWorkflows((prev) => prev.filter((w) => w.id !== id));
    } catch (e: any) {
      console.error("Delete error:", e?.response?.data || e?.message);
    }
  }
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-500" />
          <span className="font-semibold text-gray-900">AI Workflow Builder</span>
        </div>
        <div className="flex items-center gap-4">
          <CreditBadge userId={userId} />
          <button onClick={() => { localStorage.clear(); router.push("/"); }} className="text-sm text-gray-400 hover:text-gray-600">Sign out</button>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Workflows</h1>
          <button onClick={createWorkflow} className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            <Plus className="w-4 h-4" /> New workflow
          </button>
        </div>
        {loading ? (
          <div className="text-gray-400 text-sm">Loading...</div>
        ) : workflows.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔗</div>
            <p className="text-gray-500 mb-6">No workflows yet. Create your first one!</p>
            <button onClick={createWorkflow} className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium">Create workflow</button>
          </div>
        ) : (
          <div className="grid gap-4">
            {workflows.map((wf) => (
              <div key={wf.id} className="bg-white border border-gray-100 rounded-xl p-5 flex items-center justify-between hover:border-blue-400 transition-colors">
                <div>
                  <h2 className="font-medium text-gray-900">{wf.name}</h2>
                  <p className="text-sm text-gray-400 mt-0.5">{wf.description || "No description"} · {new Date(wf.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => deleteWorkflow(wf.id)} className="p-2 text-gray-300 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  <button onClick={() => router.push(`/workflow/${wf.id}`)} className="flex items-center gap-1.5 text-sm text-blue-500 font-medium">Open <ArrowRight className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}