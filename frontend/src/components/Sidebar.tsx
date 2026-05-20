"use client";

import { Brain, Terminal, ArrowRightLeft, Plus } from "lucide-react";
import { Node } from "@xyflow/react";

interface Props { onAddNode: (node: Node) => void; }

const templates = [
  { type: "llm",    label: "LLM Step", icon: Brain,          color: "text-blue-500 bg-blue-50",    desc: "Chain an AI model",  data: { label: "LLM Step", type: "llm", provider: "openai", model: "gpt-4o-mini", systemPrompt: "You are a helpful assistant.", order: 1 } },
  { type: "input",  label: "Input",    icon: Terminal,        color: "text-green-500 bg-green-50",  desc: "User text input",    data: { label: "Input", type: "input", order: 0 } },
  { type: "output", label: "Output",   icon: ArrowRightLeft,  color: "text-purple-500 bg-purple-50",desc: "Final result",       data: { label: "Output", type: "output", order: 99 } },
];

export default function Sidebar({ onAddNode }: Props) {
  function addNode(tmpl: typeof templates[0]) {
    onAddNode({
      id: `${tmpl.type}-${Date.now()}`,
      type: "default",
      position: { x: 200 + Math.random() * 200, y: 100 + Math.random() * 200 },
      data: { ...tmpl.data },
    });
  }

  return (
    <div className="w-56 bg-white border-r border-gray-100 p-4 flex flex-col gap-3 overflow-y-auto shrink-0">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Add Node</p>
      {templates.map((tmpl) => {
        const Icon = tmpl.icon;
        return (
          <button key={tmpl.type} onClick={() => addNode(tmpl)} className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-colors text-left group">
            <div className={`p-2 rounded-lg ${tmpl.color}`}><Icon className="w-4 h-4" /></div>
            <div>
              <p className="text-sm font-medium text-gray-800">{tmpl.label}</p>
              <p className="text-xs text-gray-400">{tmpl.desc}</p>
            </div>
            <Plus className="w-3.5 h-3.5 text-gray-300 group-hover:text-blue-500 ml-auto" />
          </button>
        );
      })}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Tips</p>
        <p className="text-xs text-gray-400 leading-relaxed">Drag nodes to reposition. Connect by dragging from the right handle to the left handle of the next node.</p>
      </div>
    </div>
  );
}