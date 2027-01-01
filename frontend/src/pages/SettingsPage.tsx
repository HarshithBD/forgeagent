import type { SystemStatusResponse } from "../types/api";
import { Panel } from "../components/ui/Panel";
import { StatusBadge } from "../components/ui/StatusBadge";

interface SettingsPageProps {
  status: SystemStatusResponse | null;
}

export function SettingsPage({ status }: SettingsPageProps) {
  if (!status) {
    return (
      <Panel title="System Configuration">
        <p className="text-xs text-slate-400">
          Connect to the FastAPI backend to inspect live environment readiness.
        </p>
      </Panel>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Database & Vector Store"
          subtitle="PostgreSQL + pgvector primary target; SQLite dev fallback"
          action={
            <StatusBadge tone={status.database.connected ? "emerald" : "rose"}>
              {status.database.connected ? "Connected" : "Offline"}
            </StatusBadge>
          }
        >
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-slate-800/70 pb-2">
              <dt className="text-slate-400">Active Dialect</dt>
              <dd className="font-mono text-slate-100">{status.database.dialect}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-800/70 pb-2">
              <dt className="text-slate-400">pgvector Extension</dt>
              <dd className="font-mono text-slate-100">
                {status.database.pgvector_available ? "enabled" : "not active"}
              </dd>
            </div>
            <div className="text-[11px] text-slate-400">{status.database.detail}</div>
          </dl>
        </Panel>

        <Panel
          title="Configurable LLM Provider"
          subtitle="Credentials loaded strictly from environment variables"
          action={
            <StatusBadge tone={status.llm.configured ? "cyan" : "amber"}>
              {status.llm.configured ? "Configured" : "Unconfigured"}
            </StatusBadge>
          }
        >
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-slate-800/70 pb-2">
              <dt className="text-slate-400">Provider</dt>
              <dd className="font-mono text-slate-100">{status.llm.provider}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-800/70 pb-2">
              <dt className="text-slate-400">Model</dt>
              <dd className="font-mono text-slate-100">{status.llm.model ?? "not set"}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-800/70 pb-2">
              <dt className="text-slate-400">Adapter Status</dt>
              <dd className="font-mono text-slate-300">
                {status.llm.adapter_implemented ? "implemented" : "pending (Phase 3)"}
              </dd>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {status.llm.supported_providers.map((provider) => (
                <span
                  key={provider}
                  className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                >
                  {provider}
                </span>
              ))}
            </div>
          </dl>
        </Panel>

        <Panel
          title="Docker Sandbox Security Policy"
          subtitle="Required for executing generated code and tests (Phase 5)"
          action={
            <StatusBadge tone={status.sandbox.configured ? "emerald" : "amber"}>
              {status.sandbox.configured ? "Enabled" : "Disabled"}
            </StatusBadge>
          }
        >
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
            <div>
              <dt className="text-slate-500">Base Image</dt>
              <dd className="font-mono text-slate-200">{status.sandbox.policy.image}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Memory / CPU</dt>
              <dd className="font-mono text-slate-200">
                {status.sandbox.policy.memory_limit} / {status.sandbox.policy.cpu_limit} core
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Network Access</dt>
              <dd className="font-mono text-emerald-300">
                {status.sandbox.policy.network_disabled ? "disabled" : "enabled"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Timeout</dt>
              <dd className="font-mono text-slate-200">{status.sandbox.policy.timeout_seconds}s</dd>
            </div>
            <div>
              <dt className="text-slate-500">Read-Only Root FS</dt>
              <dd className="font-mono text-emerald-300">
                {status.sandbox.policy.read_only_root_fs ? "true" : "false"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Capabilities Dropped</dt>
              <dd className="font-mono text-emerald-300">
                {status.sandbox.policy.drop_all_capabilities ? "ALL" : "default"}
              </dd>
            </div>
          </dl>
        </Panel>

        <Panel
          title="Auth, Redis & GitHub"
          subtitle="Security boundaries and asynchronous integrations"
        >
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#11161f] px-3 py-2.5">
              <div>
                <div className="font-medium text-slate-200">User Authentication</div>
                <div className="text-[11px] text-slate-400">{status.auth.detail}</div>
              </div>
              <StatusBadge tone="slate">Phase 2</StatusBadge>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#11161f] px-3 py-2.5">
              <div>
                <div className="font-medium text-slate-200">Redis Task Queue</div>
                <div className="text-[11px] text-slate-400">{status.redis.detail}</div>
              </div>
              <StatusBadge tone="slate">Phase 4</StatusBadge>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#11161f] px-3 py-2.5">
              <div>
                <div className="font-medium text-slate-200">GitHub Integration</div>
                <div className="text-[11px] text-slate-400">
                  Approval gate required before push:{" "}
                  {status.github.approval_required_for_push ? "yes" : "no"}
                </div>
              </div>
              <StatusBadge tone="slate">Phase 6</StatusBadge>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

