import {
  Activity,
  Bot,
  Code2,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "../../lib/utils";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const navItems = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/workflow", label: "Agent Pipeline", icon: GitBranch },
  { to: "/workspace", label: "Code Workspace", icon: Code2 },
  { to: "/runs", label: "Execution Logs", icon: Activity },
  { to: "/settings", label: "System & Config", icon: Settings },
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-800/80 bg-[#0b0f15] transition-all duration-200 lg:static lg:translate-x-0",
          collapsed ? "w-[72px]" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-800/80 px-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 shadow-inner shadow-cyan-500/20">
              <Bot className="h-4.5 w-4.5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold tracking-tight text-slate-50">
                  ForgePilot <span className="text-cyan-400">AI</span>
                </div>
                <div className="truncate font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  Multi-Agent Eng
                </div>
              </div>
            )}
          </div>
          <button
            onClick={onCloseMobile}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-2.5">
          {!collapsed && (
            <div className="px-2.5 pb-1.5 pt-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">
              Platform
            </div>
          )}
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onCloseMobile}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                cn(
                  "group flex items-center gap-3 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors",
                  isActive
                    ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-200"
                    : "border-transparent text-slate-400 hover:border-slate-800 hover:bg-slate-900/70 hover:text-slate-100",
                  collapsed && "justify-center px-0"
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800/80 p-3">
          {!collapsed && (
            <div className="mb-2.5 rounded-lg border border-slate-800 bg-[#0d1117] p-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Phase 1
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                Foundation live. LLM, Auth, Redis &amp; Docker Sandbox queued.
              </p>
            </div>
          )}
          <button
            onClick={onToggleCollapse}
            className="hidden w-full items-center justify-center gap-2 rounded-lg border border-slate-800/80 bg-slate-900/60 px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-100 lg:flex"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-3.5 w-3.5" />
            ) : (
              <>
                <PanelLeftClose className="h-3.5 w-3.5" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

