"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import WorkflowCanvas from "@/components/WorkflowCanvas";
import Sidebar from "@/components/Sidebar";
import CreditBadge from "@/components/CreditBadge";
import { ArrowLeft, Play, Save, Zap } from "lucide-react";

export default function WorkflowPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [workflow, setWorkflow] = useState<any>(null);
  const [nodes, setNodes] = useState<any[]>([]);
  const [edges, setEdges] = useState<any[]>([]);
  const [userId, setUserId] = useState("");
  const [jobStatus, setJobStatus] = useState<string | null>(null);
  const [jobOutput, setJobOutput] = useState("");
  const [inputText, setInputText] = useState("");
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const uid = localStorage.getItem("user_id") || "";
    setUserId(uid);
    if (!uid) { router.push("/"); return; }
    fetchWorkflow(uid);
  }, [id]);

  async function fetchWorkflow(uid: string) {
    try {
      const res = await api.get(`/workflows/${id}?user_id=${uid}`);
      setWorkflow(res.data);
      setNodes(res.data.nodes || []);
      setEdges(res.data.edges || []);
    } catch (e) { console.error(e); }
  }

  async function save() {
    setSaving(true);
    try {
      await api.put(`/workflows/${id}?user_id=${userId}`, { name: workflow.name, nodes, edges });
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  }

  async function runWorkflow() {
    if (!inputText.trim()) return;
    setRunning(true);
    setJobStatus("pending");
    setJobOutput("");
    try {
      const res = await api.post("/jobs/", { user_id: userId, workflow_id: id, input_data: { text: inputText } });
      pollJob(res.data.job_id);
    } catch (e: any) {
      setJobStatus("failed");
      setJobOutput(e?.response?.data?.detail || "Failed to start job");
      setRunning(false);
    }
  }

  function pollJob(jobId: string) {
    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/jobs/${jobId}?user_id=${userId}`);
        const job = res.data;
        setJobStatus(job.status);
        if (job.status === "completed") {
          setJobOutput(job.output || "");
          setRunning(false);
          clearInterval(interval);
        } else if (job.status === "failed") {
          setJobOutput(job.error || "Job failed");
          setRunning(false);
          clearInterval(interval);
        }
      } catch (e) { clearInterval(interval); setRunning(false); }
    }, 2000);
  }

  if (!workflow) return <div className="p-8 text-gray-400">Loading...</div>;

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-4 shrink-0">
        <button onClick={() => router.push("/dashboard")} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></button>
        <Zap className="w-4 h-4 text-blue-500" />
        <input value={workflow.name} onChange={(e) => setWorkflow({ ...workflow, name: e.target.value })} className="text-sm font-medium text-gray-900 bg-transparent border-none outline-none" />
        <div className="flex-1" />
        <CreditBadge userId={userId} />
        <button onClick={save} disabled={saving} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 border border-gray-200 rounded-lg px-3 py-1.5">
          <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save"}
        </button>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <Sidebar onAddNode={(node) => setNodes((prev) => [...prev, node])} />
        <div className="flex-1 flex flex-col">
          <WorkflowCanvas nodes={nodes} edges={edges} onNodesChange={setNodes} onEdgesChange={setEdges} />
          <div className="bg-white border-t border-gray-100 p-4 space-y-3 shrink-0">
            <div className="flex gap-3">
              <input value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Enter input text for your workflow..." className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <button onClick={runWorkflow} disabled={running || !inputText.trim()} className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium">
                <Play className="w-4 h-4" /> {running ? "Running..." : "Run"}
              </button>
            </div>
            {jobStatus && (
              <div className="text-sm">
                <span className={`font-medium ${jobStatus === "completed" ? "text-green-600" : jobStatus === "failed" ? "text-red-500" : "text-yellow-500"}`}>
                  {jobStatus === "completed" ? "✓ Done" : jobStatus === "failed" ? "✗ Failed" : jobStatus === "running" ? "⟳ Running..." : "⧖ Queued"}
                </span>
                {jobOutput && <div className="mt-2 bg-gray-50 border border-gray-100 rounded-lg p-3 text-gray-700 whitespace-pre-wrap max-h-40 overflow-y-auto">{jobOutput}</div>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}