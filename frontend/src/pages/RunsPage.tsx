import { Activity, FileCheck2 } from "lucide-react";
import { Panel } from "../components/ui/Panel";
import { StatusBadge } from "../components/ui/StatusBadge";

export function RunsPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel
        title="Workflow Execution History"
        subtitle="Persisted in workflow_runs and agent_executions tables"
        action={<StatusBadge tone="slate">Phase 4</StatusBadge>}
      >
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <Activity className="h-8 w-8 text-slate-600" />
          <p className="mt-3 text-xs font-medium text-slate-300">No workflow runs executed yet</p>
          <p className="mt-1 max-w-xs text-[11px] text-slate-500">
            Once LangGraph runtime and Redis background workers are enabled in Phase 4, every agent
            step, duration, input/output payload, and error will stream here.
          </p>
        </div>
      </Panel>

      <Panel
        title="Testing & Security Reports"
        subtitle="Docker sandbox pytest output & Code Reviewer findings"
        action={<StatusBadge tone="slate">Phase 5</StatusBadge>}
      >
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <FileCheck2 className="h-8 w-8 text-slate-600" />
          <p className="mt-3 text-xs font-medium text-slate-300">No test reports available</p>
          <p className="mt-1 max-w-xs text-[11px] text-slate-500">
            Automated test suites will execute exclusively inside isolated Docker containers with
            strict CPU, memory, and network restrictions.
          </p>
        </div>
      </Panel>
    </div>
  );
}

