import { FolderTree, Terminal } from "lucide-react";
import { Panel } from "../components/ui/Panel";
import { StatusBadge } from "../components/ui/StatusBadge";

const placeholderTree = [
  "src/",
  "  app/",
  "    main.py",
  "    routes.py",
  "    schemas.py",
  "tests/",
  "  test_api.py",
  "Dockerfile",
  "README.md",
];

export function WorkspacePage() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
        <span>
          <strong>Foundation Layout Shell:</strong> Live file editing, Monaco editor integration,
          and isolated Docker sandbox terminal streaming will be connected in Phases 4 &amp; 5.
        </span>
        <StatusBadge tone="amber">Read-Only Preview</StatusBadge>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel
          className="lg:col-span-3"
          title="Workspace Files"
          action={<FolderTree className="h-3.5 w-3.5 text-slate-500" />}
          bodyClassName="p-3"
        >
          <div className="space-y-1 font-mono text-[11px] text-slate-400">
            {placeholderTree.map((line) => (
              <div
                key={line}
                className="rounded px-2 py-1 hover:bg-slate-800/60 hover:text-slate-200"
              >
                {line}
              </div>
            ))}
          </div>
          <p className="mt-4 px-2 text-[11px] text-slate-500">
            No generated project files stored yet.
          </p>
        </Panel>

        <div className="flex flex-col gap-4 lg:col-span-9">
          <Panel
            title="Code Editor"
            subtitle="Monaco Editor binds to project_files table in Phase 4"
            bodyClassName="p-0"
          >
            <div className="min-h-[280px] bg-[#090c10] p-5 font-mono text-xs leading-relaxed text-slate-400">
              <div className="text-slate-600">
                # Awaiting Phase 3/4 Developer Agent output...
              </div>
              <div className="mt-2 text-slate-500">
                # Generated source files will be stored versioned in the `project_files`
              </div>
              <div className="text-slate-500">
                # table with SHA-256 digests and agent attribution.
              </div>
            </div>
          </Panel>

          <Panel
            title="Sandbox Terminal"
            subtitle="Isolated Docker container stdout/stderr stream (Phase 5)"
            action={<Terminal className="h-3.5 w-3.5 text-slate-500" />}
            bodyClassName="p-0"
          >
            <div className="min-h-[150px] bg-[#070a0e] p-4 font-mono text-[11px] text-slate-400">
              <div>
                <span className="text-emerald-400">sandbox@forgepilot</span>
                <span className="text-slate-600">:</span>
                <span className="text-cyan-400">~/workspace</span>
                <span className="text-slate-500">$ </span>
                <span className="text-slate-400">
                  Docker sandbox runner disabled (SANDBOX_ENABLED=false).
                </span>
              </div>
              <div className="mt-1 text-slate-600">
                Security policy: network=none · read-only rootfs · cap-drop=ALL · non-root user
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

