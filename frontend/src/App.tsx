import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { api, ApiClientError } from "./lib/api";
import { DashboardPage } from "./pages/DashboardPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { RunsPage } from "./pages/RunsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { WorkflowPage } from "./pages/WorkflowPage";
import { WorkspacePage } from "./pages/WorkspacePage";
import type { AgentMetadata, SystemStatusResponse, WorkflowGraphSpec } from "./types/api";

export function App() {
  const [status, setStatus] = useState<SystemStatusResponse | null>(null);
  const [agents, setAgents] = useState<AgentMetadata[]>([]);
  const [graph, setGraph] = useState<WorkflowGraphSpec | null>(null);
  const [apiOnline, setApiOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncPlatform = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statusRes, agentsRes, graphRes] = await Promise.all([
        api.systemStatus(),
        api.listAgents(),
        api.getWorkflowGraph(),
      ]);
      setStatus(statusRes);
      setAgents(agentsRes);
      setGraph(graphRes);
      setApiOnline(true);
    } catch (err) {
      setApiOnline(false);
      setError(
        err instanceof ApiClientError
          ? `${err.message} (${err.code})`
          : "Unable to reach ForgePilot backend API."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void syncPlatform();
  }, [syncPlatform]);

  return (
    <BrowserRouter>
      <AppShell
        status={status}
        apiOnline={apiOnline}
        loading={loading}
        onRefresh={() => void syncPlatform()}
      >
        <Routes>
          <Route
            path="/"
            element={<DashboardPage status={status} agents={agents} error={error} />}
          />
          <Route path="/projects" element={<ProjectsPage onMutated={() => void syncPlatform()} />} />
          <Route path="/workflow" element={<WorkflowPage graph={graph} agents={agents} />} />
          <Route path="/workspace" element={<WorkspacePage />} />
          <Route path="/runs" element={<RunsPage />} />
          <Route path="/settings" element={<SettingsPage status={status} />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;

