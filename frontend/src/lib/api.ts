import type {
  AgentMetadata,
  ApiErrorEnvelope,
  HealthResponse,
  PaginatedResponse,
  Project,
  ProjectCreateInput,
  ProjectUpdateInput,
  Requirement,
  RequirementCreateInput,
  SystemStatusResponse,
  WorkflowGraphSpec,
} from "../types/api";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
const V1_PREFIX = `${API_BASE}/api/v1`;

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId?: string | null;

  constructor(message: string, status: number, code = "http_error", requestId?: string | null) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${V1_PREFIX}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  let body: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    body = await response.json();
  }

  if (!response.ok) {
    const errPayload = body as Partial<ApiErrorEnvelope> | null;
    const message =
      errPayload?.error?.message ?? `Request failed with status ${response.status}`;
    const code = errPayload?.error?.code ?? "http_error";
    const requestId = errPayload?.error?.request_id ?? response.headers.get("x-request-id");
    throw new ApiClientError(message, response.status, code, requestId);
  }

  return body as T;
}

export const api = {
  health: () => request<HealthResponse>("/health"),
  systemStatus: () => request<SystemStatusResponse>("/system/status"),
  listAgents: () => request<AgentMetadata[]>("/agents"),
  getWorkflowGraph: () => request<WorkflowGraphSpec>("/workflows/graph"),

  listProjects: () => request<PaginatedResponse<Project>>("/projects"),
  createProject: (input: ProjectCreateInput) =>
    request<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateProject: (id: string, input: ProjectUpdateInput) =>
    request<Project>(`/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  deleteProject: (id: string) =>
    request<void>(`/projects/${id}`, {
      method: "DELETE",
    }),

  listRequirements: (projectId: string) =>
    request<Requirement[]>(`/projects/${projectId}/requirements`),
  createRequirement: (projectId: string, input: RequirementCreateInput) =>
    request<Requirement>(`/projects/${projectId}/requirements`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
};

