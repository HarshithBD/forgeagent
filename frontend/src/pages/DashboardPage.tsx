import {
  ArrowRight,
  Bot,
  Box,
  Database,
  FileCode2,
  FolderKanban,
  GitBranch,
  Lock,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { AgentMetadata, SystemStatusResponse } from "../types/api";
import { MetricCard } from "../components/ui/MetricCard";
import { Panel } from "../components/ui/Panel";
import { StatusBadge } from "../components/ui/StatusBadge";

interface DashboardPageProps {
  status: SystemStatusResponse | null;
  agents: AgentMetadata[];
  error: string | null;
}

export function DashboardPage({ status, agents, error }: DashboardPageProps) {
  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <span className="font-semibold">Backend connection error:</span> {error}. Ensure FastAPI is
          running on port 8000.
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-gradient-to-br from-[#0e1520] via-[#0d1117] to-[#090c10] p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <StatusBadge tone="cyan" dot>
              {status?.phase ?? "Phase 1 — Foundation"}
            </StatusBadge>
            <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl">
              ForgePilot AI Engineering Control Plane
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              React + TypeScript frontend connected live to FastAPI, SQLAlchemy 2, Alembic
              migrations, and the 7-agent LangGraph architecture. Autonomous execution, LLM
              adapters, Redis workers, and Docker sandboxes are cleanly stubbed for subsequent
              phases.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
            >
              Manage Projects
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/workflow"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
            >
              <GitBranch className="h-3.5 w-3.5 text-cyan-400" />
              Inspect Pipeline
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Projects"
          value={status?.counts.projects ?? "—"}
          detail="Persisted via /api/v1/projects"
          icon={FolderKanban}
        />
        <MetricCard
          label="Requirements"
          value={status?.counts.requirements ?? "—"}
          detail="Natural-language specs stored"
          icon={FileCode2}
          accent="text-indigo-400"
        />
        <MetricCard
          label="Registered Agents"
          value={status?.counts.registered_agents ?? agents.length}
          detail="Typed contracts ready in backend"
          icon={Bot}
          accent="text-emerald-400"
        />
        <MetricCard
          label="Database Engine"
          value={status?.database.dialect ?? "offline"}
          detail={
            status?.database.pgvector_available
              ? "pgvector extension enabled"
              : "pgvector DDL ready (Postgres)"
          }
          icon={Database}
          accent="text-amber-400"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          className="xl:col-span-2"
          title="Specialized AI Agent Roster"
          subtitle="Modular agent contracts registered on /api/v1/agents"
          action={
            <Link
              to="/workflow"
              className="text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              Open Graph →
            </Link>
          }
        >
          <div className="grid gap-3 md:grid-cols-2">
            {agents.map((agent) => (
              <div
                key={agent.role}
                className="rounded-xl border border-slate-800/80 bg-[#11161f] p-3.5 transition-colors hover:border-slate-700"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-700 bg-slate-900 font-mono text-[11px] font-semibold text-cyan-300">
                      0{agent.phase_order}
                    </span>
                    <h3 className="text-xs font-semibold text-slate-100">{agent.name}</h3>
                  </div>
                  <StatusBadge tone="indigo">Contract Ready</StatusBadge>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{agent.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-500">
                  <span className="rounded bg-slate-900 px-1.5 py-0.5 text-slate-300">
                    {agent.input_schema_name} → {agent.output_schema_name}
                  </span>
                  {agent.requires_sandbox && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 text-amber-300">
                      <Box className="h-3 w-3" /> Sandbox
                    </span>
                  )}
                  {agent.requires_approval_gate && (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-emerald-300">
                      <Lock className="h-3 w-3" /> Approval
                    </span>
                  )}
                </div>
              </div>
            ))}
            {agents.length === 0 && (
              <p className="col-span-full text-xs text-slate-500">
                No agent metadata loaded yet. Start the backend server to query /api/v1/agents.
              </p>
            )}
          </div>
        </Panel>

        <Panel
          title="Infrastructure Readiness"
          subtitle="Honest live capability flags from backend"
          action={
            <Link to="/settings" className="text-xs font-medium text-cyan-400 hover:text-cyan-300">
              Details →
            </Link>
          }
        >
          <div className="space-y-3">
            {[
              {
                label: "FastAPI + SQLAlchemy",
                ready: Boolean(status?.database.connected),
                note: status?.database.detail ?? "Waiting for API",
                tone: status?.database.connected ? ("emerald" as const) : ("rose" as const),
                badge: status?.database.connected ? "Live" : "Offline",
              },
              {
                label: "User Auth (JWT/Argon2)",
                ready: false,
                note: "Scheduled for Phase 2",
                tone: "slate" as const,
                badge: "Planned",
              },
              {
                label: "LLM Provider Adapter",
                ready: false,
                note: `Provider: ${status?.llm.provider ?? "unconfigured"}`,
                tone: "amber" as const,
                badge: "Phase 3",
              },
              {
                label: "LangGraph + Redis Queue",
                ready: false,
                note: "Graph defined; runtime queued",
                tone: "indigo" as const,
                badge: "Phase 4",
              },
              {
                label: "Docker Sandbox Runner",
                ready: false,
                note: status
                  ? `${status.sandbox.policy.memory_limit} RAM · net=${
                      status.sandbox.policy.network_disabled ? "off" : "on"
                    }`
                  : "Policy configured",
                tone: "amber" as const,
                badge: "Phase 5",
              },
              {
                label: "GitHub API Integration",
                ready: false,
                note: "Approval gate required for push",
                tone: "slate" as const,
                badge: "Phase 6",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-start justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#11161f] px-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
                    <Sparkles
                      className={`h-3 w-3 ${item.ready ? "text-emerald-400" : "text-slate-500"}`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">{item.note}</p>
                </div>
                <StatusBadge tone={item.tone}>{item.badge}</StatusBadge>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

