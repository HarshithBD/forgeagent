import { useCallback, useEffect, useState, type FormEvent } from "react";
import { FilePlus2, FolderKanban, Plus, Trash2 } from "lucide-react";
import { api, ApiClientError } from "../lib/api";
import { formatRelativeTime } from "../lib/utils";
import type { Project, Requirement, RequirementPriority } from "../types/api";
import { Panel } from "../components/ui/Panel";
import { StatusBadge } from "../components/ui/StatusBadge";

interface ProjectsPageProps {
  onMutated: () => void;
}

export function ProjectsPage({ onMutated }: ProjectsPageProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create project form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [stackInput, setStackInput] = useState("Python, FastAPI, React, PostgreSQL");
  const [creating, setCreating] = useState(false);

  // Create requirement form state
  const [reqTitle, setReqTitle] = useState("");
  const [reqPrompt, setReqPrompt] = useState("");
  const [reqPriority, setReqPriority] = useState<RequirementPriority>("high");
  const [submittingReq, setSubmittingReq] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listProjects();
      setProjects(res.items);
      setSelectedId((prev) => {
        if (prev && res.items.some((p) => p.id === prev)) return prev;
        return res.items[0]?.id ?? null;
      });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadRequirements = useCallback(async (projectId: string | null) => {
    if (!projectId) {
      setRequirements([]);
      return;
    }
    try {
      const res = await api.listRequirements(projectId);
      setRequirements(res);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load requirements.");
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    void loadRequirements(selectedId);
  }, [selectedId, loadRequirements]);

  async function handleCreateProject(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const tech_stack = stackInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const created = await api.createProject({ name, description, tech_stack });
      setName("");
      setDescription("");
      setSelectedId(created.id);
      await loadProjects();
      onMutated();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to create project.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteProject(projectId: string) {
    setError(null);
    try {
      await api.deleteProject(projectId);
      await loadProjects();
      onMutated();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to delete project.");
    }
  }

  async function handleCreateRequirement(event: FormEvent) {
    event.preventDefault();
    if (!selectedId || !reqTitle.trim() || !reqPrompt.trim()) return;
    setSubmittingReq(true);
    setError(null);
    try {
      await api.createRequirement(selectedId, {
        title: reqTitle,
        raw_prompt: reqPrompt,
        priority: reqPriority,
      });
      setReqTitle("");
      setReqPrompt("");
      await loadRequirements(selectedId);
      onMutated();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to save requirement.");
    } finally {
      setSubmittingReq(false);
    }
  }

  const selectedProject = projects.find((p) => p.id === selectedId) ?? null;

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-5">
          <Panel
            title="New Engineering Project"
            subtitle="Creates a persisted record in POST /api/v1/projects"
          >
            <form onSubmit={handleCreateProject} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Project Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Payments Ledger Service"
                  required
                  minLength={2}
                  className="w-full rounded-lg border border-slate-800 bg-[#090c10] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-cyan-500/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="Short summary of what this software should accomplish"
                  className="w-full rounded-lg border border-slate-800 bg-[#090c10] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-cyan-500/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Target Tech Stack (comma-separated)
                </label>
                <input
                  value={stackInput}
                  onChange={(e) => setStackInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-[#090c10] px-3 py-2 font-mono text-xs text-slate-200 focus:border-cyan-500/60 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                {creating ? "Creating..." : "Create Project"}
              </button>
            </form>
          </Panel>

          <Panel
            title={`Projects (${projects.length})`}
            subtitle="Select a project to manage requirements"
            bodyClassName="p-3"
          >
            {loading ? (
              <p className="px-2 py-6 text-center text-xs text-slate-500">Loading projects...</p>
            ) : projects.length === 0 ? (
              <div className="px-2 py-8 text-center">
                <FolderKanban className="mx-auto h-7 w-7 text-slate-600" />
                <p className="mt-2 text-xs text-slate-400">No projects yet. Create one above.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {projects.map((project) => {
                  const active = project.id === selectedId;
                  return (
                    <div
                      key={project.id}
                      onClick={() => setSelectedId(project.id)}
                      className={`cursor-pointer rounded-xl border p-3 transition-colors ${
                        active
                          ? "border-cyan-500/40 bg-cyan-500/5"
                          : "border-slate-800/80 bg-[#11161f] hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-100">
                            {project.name}
                          </div>
                          <div className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
                            /{project.slug} · {formatRelativeTime(project.created_at)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <StatusBadge tone="cyan">{project.status}</StatusBadge>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleDeleteProject(project.id);
                            }}
                            className="rounded p-1 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
                            title="Delete project"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      {project.description && (
                        <p className="mt-2 line-clamp-2 text-xs text-slate-400">
                          {project.description}
                        </p>
                      )}
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {project.tech_stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-slate-800 bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>
        </div>

        <div className="xl:col-span-7">
          <Panel
            title={
              selectedProject
                ? `Requirements — ${selectedProject.name}`
                : "Natural-Language Requirements"
            }
            subtitle="Stored directly in PostgreSQL/SQLite. AI requirement analysis connects in Phase 3."
          >
            {!selectedProject ? (
              <div className="py-12 text-center text-xs text-slate-500">
                Select or create a project to submit requirements.
              </div>
            ) : (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateRequirement}
                  className="space-y-3 rounded-xl border border-slate-800/80 bg-[#11161f] p-4"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                    <FilePlus2 className="h-4 w-4 text-cyan-400" />
                    Submit Natural-Language Requirement
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4">
                    <input
                      value={reqTitle}
                      onChange={(e) => setReqTitle(e.target.value)}
                      placeholder="Requirement title (e.g. Role-based Auth)"
                      required
                      minLength={3}
                      className="rounded-lg border border-slate-800 bg-[#090c10] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-cyan-500/60 focus:outline-none sm:col-span-3"
                    />
                    <select
                      value={reqPriority}
                      onChange={(e) => setReqPriority(e.target.value as RequirementPriority)}
                      className="rounded-lg border border-slate-800 bg-[#090c10] px-3 py-2 text-xs text-slate-200 focus:border-cyan-500/60 focus:outline-none"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                  <textarea
                    value={reqPrompt}
                    onChange={(e) => setReqPrompt(e.target.value)}
                    required
                    minLength={10}
                    rows={3}
                    placeholder="Describe the software requirement, edge cases, API behavior, and constraints in natural language..."
                    className="w-full rounded-lg border border-slate-800 bg-[#090c10] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-cyan-500/60 focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] text-slate-500">
                      Status starts as <code className="font-mono text-slate-300">submitted</code>{" "}
                      (LLM execution queued for Phase 3).
                    </span>
                    <button
                      type="submit"
                      disabled={submittingReq}
                      className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
                    >
                      {submittingReq ? "Saving..." : "Save Requirement"}
                    </button>
                  </div>
                </form>

                <div className="space-y-3">
                  {requirements.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      No requirements submitted for this project yet.
                    </p>
                  ) : (
                    requirements.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl border border-slate-800/80 bg-[#0f141c] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-xs font-semibold text-slate-100">{req.title}</h3>
                          <div className="flex items-center gap-2">
                            <StatusBadge
                              tone={
                                req.priority === "critical"
                                  ? "rose"
                                  : req.priority === "high"
                                    ? "amber"
                                    : "slate"
                              }
                            >
                              {req.priority}
                            </StatusBadge>
                            <StatusBadge tone="indigo">{req.status}</StatusBadge>
                          </div>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-400">
                          {req.raw_prompt}
                        </p>
                        <div className="mt-2 font-mono text-[10px] text-slate-500">
                          Saved {formatRelativeTime(req.created_at)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

