import { useState, type ReactNode } from "react";
import type { SystemStatusResponse } from "../../types/api";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

interface AppShellProps {
  status: SystemStatusResponse | null;
  apiOnline: boolean;
  loading: boolean;
  onRefresh: () => void;
  children: ReactNode;
}

export function AppShell({ status, apiOnline, loading, onRefresh, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#090c10] text-slate-100">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          status={status}
          apiOnline={apiOnline}
          loading={loading}
          onRefresh={onRefresh}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <main className="bg-dev-grid flex-1 overflow-y-auto px-4 py-6 lg:px-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

