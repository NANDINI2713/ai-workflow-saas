"use client";

import { Handle, Position } from "@xyflow/react";
import { Brain, Terminal, ArrowRightLeft } from "lucide-react";

interface LLMNodeData {
  label: string;
  type: "input" | "llm" | "output";
  provider?: string;
  model?: string;
  systemPrompt?: string;
}

const typeConfig = {
  input:  { icon: Terminal,       color: "bg-green-50  border-green-200",  iconColor: "text-green-500",  label: "Input"  },
  llm:    { icon: Brain,          color: "bg-blue-50   border-blue-200",   iconColor: "text-blue-500",   label: "LLM"    },
  output: { icon: ArrowRightLeft, color: "bg-purple-50 border-purple-200", iconColor: "text-purple-500", label: "Output" },
};

export default function LLMNode({ data }: { data: LLMNodeData }) {
  const config = typeConfig[data.type] || typeConfig.llm;
  const Icon = config.icon;

  return (
    <div className={`min-w-48 border-2 rounded-xl p-4 shadow-sm bg-white ${config.color}`}>
      {data.type !== "input" && (
        <Handle type="target" position={Position.Left} className="!w-3 !h-3 !bg-gray-300 !border-2 !border-white" />
      )}
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 rounded-lg bg-white shadow-sm">
          <Icon className={`w-4 h-4 ${config.iconColor}`} />
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{config.label}</p>
          <p className="text-sm font-medium text-gray-800">{data.label}</p>
        </div>
      </div>
      {data.type === "llm" && (
        <div className="space-y-1">
          <div className="flex gap-1.5"><span className="text-xs text-gray-400">Provider:</span><span className="text-xs font-medium text-gray-700">{data.provider || "openai"}</span></div>
          <div className="flex gap-1.5"><span className="text-xs text-gray-400">Model:</span><span className="text-xs font-medium text-gray-700">{data.model || "gpt-4o-mini"}</span></div>
          {data.systemPrompt && <p className="text-xs text-gray-400 truncate max-w-44 mt-1">{data.systemPrompt}</p>}
        </div>
      )}
      {data.type !== "output" && (
        <Handle type="source" position={Position.Right} className="!w-3 !h-3 !bg-gray-300 !border-2 !border-white" />
      )}
    </div>
  );
}