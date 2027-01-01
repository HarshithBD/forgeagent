import { useState } from "react";
import { ArrowRight, Box, GitBranch, Lock, RotateCcw } from "lucide-react";
import type { AgentMetadata, WorkflowGraphSpec, WorkflowNodeSpec } from "../types/api";
import { Panel } from "../components/ui/Panel";
import { StatusBadge } from "../components/ui/StatusBadge";

interface WorkflowPageProps {
  graph: WorkflowGraphSpec | null;
  agents: AgentMetadata[];
}

export function WorkflowPage({ graph, agents }: WorkflowPageProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>("project_manager");

  if (!graph) {
    return (
      <Panel title="Agent Pipeline">
        <p className="text-xs text-slate-400">
          Workflow topology not loaded. Ensure the FastAPI backend is reachable at
          /api/v1/workflows/graph.
        </p>
      </Panel>
    );
  }

  const selectedNode: WorkflowNodeSpec | undefined =
    graph.nodes.find((n) => n.id === selectedNodeId) ?? graph.nodes[0];
  const selectedAgent = selectedNode?.agent_role
    ? agents.find((a) => a.role === selectedNode.agent_role)
    : undefined;

  const outgoingEdges = graph.edges.filter((e) => e.source === selectedNode?.id);
  const incomingEdges = graph.edges.filter((e) => e.target === selectedNode?.id);

  return (
    <div className="space-y-6">
      <Panel
        title={graph.name}
        subtitle={`Graph ID: ${graph.graph_id} · Engine: ${graph.engine} · Max repair cycles: ${graph.max_repair_iterations}`}
        action={
          <StatusBadge tone={graph.execution_ready ? "emerald" : "amber"} dot>
            {graph.execution_ready ? "Execution Ready" : "Topology Defined (Phase 4 Runtime)"}
          </StatusBadge>
        }
      >
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          {graph.nodes.map((node, index) => {
            const active = node.id === selectedNode?.id;
            const tone =
              node.node_type === "gate"
                ? "border-emerald-500/40"
                : node.node_type === "start" || node.node_type === "end"
                  ? "border-slate-700"
                  : "border-cyan-500/30";
            return (
              <button
                key={node.id}
                onClick={() => setSelectedNodeId(node.id)}
                className={`relative flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                  active
                    ? "border-cyan-400 bg-cyan-500/10 ring-1 ring-cyan-500/30"
                    : `${tone} bg-[#11161f] hover:border-slate-500`
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-slate-500">
                    NODE {String(node.phase_order).padStart(2, "0")}
                  </span>
                  {node.node_type === "gate" ? (
                    <Lock className="h-3.5 w-3.5 text-emerald-400" />
                  ) : node.id === "testing" ? (
                    <Box className="h-3.5 w-3.5 text-amber-400" />
                  ) : node.id === "debugging" ? (
                    <RotateCcw className="h-3.5 w-3.5 text-rose-400" />
                  ) : (
                    <GitBranch className="h-3.5 w-3.5 text-cyan-400" />
                  )}
                </div>
                <span className="mt-2 text-xs font-semibold text-slate-100">{node.label}</span>
                <span className="mt-1 line-clamp-2 text-[11px] text-slate-400">
                  {node.description}
                </span>
                {index < graph.nodes.length - 1 && (
                  <ArrowRight className="absolute -right-2.5 top-1/2 hidden h-3.5 w-3.5 -translate-y-1/2 text-slate-600 lg:block" />
                )}
              </button>
            );
          })}
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          className="xl:col-span-2"
          title={selectedNode ? `Selected Node: ${selectedNode.label}` : "Node Inspector"}
          subtitle={selectedNode?.description}
        >
          {selectedAgent ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <StatusBadge tone="indigo">Status: {selectedAgent.implementation_status}</StatusBadge>
                <StatusBadge tone="slate">Input: {selectedAgent.input_schema_name}</StatusBadge>
                <StatusBadge tone="slate">Output: {selectedAgent.output_schema_name}</StatusBadge>
                {selectedAgent.requires_sandbox && (
                  <StatusBadge tone="amber">Requires Docker Sandbox</StatusBadge>
                )}
                {selectedAgent.requires_approval_gate && (
                  <StatusBadge tone="emerald">Approval Gate Escalation</StatusBadge>
                )}
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Responsibilities
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {selectedAgent.responsibilities.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 rounded-lg border border-slate-800/70 bg-[#11161f] px-3 py-2"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Control node (<code className="font-mono text-slate-200">{selectedNode?.node_type}</code>
              ). Enforces workflow intake, mandatory user approval before risky operations/pushes,
              or final artifact handoff.
            </p>
          )}
        </Panel>

        <Panel title="Transitions" subtitle="Directed & conditional LangGraph edges">
          <div className="space-y-4 text-xs">
            <div>
              <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Incoming ({incomingEdges.length})
              </div>
              {incomingEdges.length === 0 ? (
                <p className="text-slate-500">Entry point</p>
              ) : (
                <div className="space-y-1.5">
                  {incomingEdges.map((edge, i) => (
                    <div
                      key={`${edge.source}-${i}`}
                      className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#11161f] px-3 py-1.5 font-mono text-[11px]"
                    >
                      <span className="text-slate-300">{edge.source} →</span>
                      <span className="text-cyan-300">{edge.label || "always"}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Outgoing ({outgoingEdges.length})
              </div>
              {outgoingEdges.length === 0 ? (
                <p className="text-slate-500">Terminal node</p>
              ) : (
                <div className="space-y-1.5">
                  {outgoingEdges.map((edge, i) => (
                    <div
                      key={`${edge.target}-${i}`}
                      className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#11161f] px-3 py-1.5 font-mono text-[11px]"
                    >
                      <span className="text-slate-300">→ {edge.target}</span>
                      <span
                        className={
                          edge.conditional ? "text-amber-300" : "text-slate-400"
                        }
                      >
                        {edge.label || "always"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

