import { Menu, RefreshCw, ShieldCheck } from "lucide-react";
import { useLocation } from "react-router-dom";
import type { SystemStatusResponse } from "../../types/api";
import { StatusBadge } from "../ui/StatusBadge";

interface TopBarProps {
  status: SystemStatusResponse | null;
  apiOnline: boolean;
  loading: boolean;
  onRefresh: () => void;
  onOpenMobile: () => void;
}

const routeTitles: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Engineering Command Center",
    subtitle: "Platform health, active projects, and specialized agent roster",
  },
  "/projects": {
    title: "Projects & Requirements",
    subtitle: "Create projects and submit natural-language requirements to the backend API",
  },
  "/workflow": {
    title: "LangGraph Multi-Agent Pipeline",
    subtitle: "Stateful 7-agent orchestration graph, conditional repair loops, and approval gates",
  },
  "/workspace": {
    title: "Developer Code Workspace",
    subtitle: "File explorer, code editor, and Docker sandbox terminal shell",
  },
  "/runs": {
    title: "Execution Logs & Test Reports",
    subtitle: "Agent activity tracking and sandbox test run telemetry",
  },
  "/settings": {
    title: "System & Integrations",
    subtitle: "Runtime readiness across PostgreSQL/pgvector, Redis, LLM providers, Docker, and GitHub",
  },
};

export function TopBar({ status, apiOnline, loading, onRefresh, onOpenMobile }: TopBarProps) {
  const { pathname } = useLocation();
  const meta = routeTitles[pathname] ?? routeTitles["/"];

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#090c10]/90 px-4 backdrop-blur-md lg:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="rounded-lg border border-slate-800 p-1.5 text-slate-300 hover:bg-slate-900 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-slate-100">{meta.title}</h1>
          <p className="hidden truncate text-[11px] text-slate-400 sm:block">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <StatusBadge tone={apiOnline ? "emerald" : "rose"} dot>
          {apiOnline ? "API Online" : "API Offline"}
        </StatusBadge>

        {status && (
          <StatusBadge tone={status.database.connected ? "cyan" : "rose"} className="hidden md:inline-flex">
            DB: {status.database.dialect}
            {status.database.pgvector_available ? " + pgvector" : ""}
          </StatusBadge>
        )}

        <div className="hidden items-center gap-1 rounded-full border border-slate-800 bg-slate-900/60 px-2.5 py-0.5 text-[11px] text-slate-400 xl:flex">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>Approval Gate On</span>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white disabled:opacity-50"
          title="Refresh backend status"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-cyan-400" : ""}`} />
          <span className="hidden sm:inline">Sync</span>
        </button>
      </div>
    </header>
  );
}

