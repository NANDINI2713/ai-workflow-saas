"use client";

import { useCallback } from "react";
import {
  ReactFlow, Background, Controls, MiniMap,
  addEdge, Connection, Edge, Node,
  useNodesState, useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

interface Props {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: (nodes: Node[]) => void;
  onEdgesChange: (edges: Edge[]) => void;
}

export default function WorkflowCanvas({ nodes: initialNodes, edges: initialEdges, onNodesChange, onEdgesChange }: Props) {
  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(initialEdges);

  const onConnect = useCallback((connection: Connection) => {
    const newEdges = addEdge(connection, edges);
    setEdges(newEdges);
    onEdgesChange(newEdges);
  }, [edges]);

  return (
    <div className="flex-1 w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChangeInternal}
        onEdgesChange={onEdgesChangeInternal}
        onConnect={onConnect}
        fitView
        className="bg-gray-50"
      >
        <Background color="#e5e7eb" gap={20} />
        <Controls />
        <MiniMap nodeColor="#4f6ef7" maskColor="rgba(0,0,0,0.05)" />
      </ReactFlow>
    </div>
  );
}