export type ProjectStatus =
  | "draft"
  | "planning"
  | "in_progress"
  | "review"
  | "completed"
  | "failed"
  | "archived";

export type RequirementPriority = "low" | "medium" | "high" | "critical";

export type RequirementStatus =
  | "submitted"
  | "analyzed"
  | "planned"
  | "implementing"
  | "verified";

export type AgentRole =
  | "project_manager"
  | "architect"
  | "developer"
  | "code_reviewer"
  | "testing"
  | "debugging"
  | "documentation";

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
  timestamp: string;
}

export interface DatabaseHealth {
  connected: boolean;
  dialect: string;
  pgvector_available: boolean;
  detail: string;
}

export interface SystemStatusResponse {
  service: string;
  version: string;
  environment: string;
  phase: string;
  database: DatabaseHealth;
  redis: {
    configured: boolean;
    connected: boolean;
    adapter_implemented: boolean;
    detail: string;
  };
  auth: {
    secret_configured: boolean;
    adapter_implemented: boolean;
    detail: string;
  };
  llm: {
    provider: string;
    model: string | null;
    configured: boolean;
    adapter_implemented: boolean;
    supported_providers: string[];
  };
  sandbox: {
    configured: boolean;
    adapter_implemented: boolean;
    policy: {
      enabled: boolean;
      image: string;
      memory_limit: string;
      cpu_limit: number;
      timeout_seconds: number;
      network_disabled: boolean;
      read_only_root_fs: boolean;
      drop_all_capabilities: boolean;
      non_root_user: boolean;
    };
  };
  github: {
    configured: boolean;
    adapter_implemented: boolean;
    approval_required_for_push: boolean;
  };
  orchestration: {
    engine: string;
    graph_defined: boolean;
    execution_ready: boolean;
    detail: string;
  };
  counts: {
    projects: number;
    requirements: number;
    registered_agents: number;
  };
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  description: string;
  tech_stack: string[];
  status: ProjectStatus;
  repository_url: string | null;
  default_branch: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectCreateInput {
  name: string;
  description: string;
  tech_stack: string[];
  repository_url?: string | null;
  default_branch?: string;
}

export interface ProjectUpdateInput {
  name?: string;
  description?: string;
  tech_stack?: string[];
  status?: ProjectStatus;
}

export interface Requirement {
  id: string;
  project_id: string;
  title: string;
  raw_prompt: string;
  structured_spec: Record<string, unknown>;
  priority: RequirementPriority;
  status: RequirementStatus;
  created_at: string;
  updated_at: string;
}

export interface RequirementCreateInput {
  title: string;
  raw_prompt: string;
  priority: RequirementPriority;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface AgentMetadata {
  role: AgentRole;
  name: string;
  phase_order: number;
  description: string;
  responsibilities: string[];
  input_schema_name: string;
  output_schema_name: string;
  requires_sandbox: boolean;
  requires_approval_gate: boolean;
  implementation_status: "contract_ready" | "implemented";
}

export interface WorkflowNodeSpec {
  id: string;
  label: string;
  agent_role: AgentRole | null;
  node_type: "start" | "agent" | "gate" | "end";
  description: string;
  phase_order: number;
}

export interface WorkflowEdgeSpec {
  source: string;
  target: string;
  label: string;
  conditional: boolean;
}

export interface WorkflowGraphSpec {
  graph_id: string;
  name: string;
  engine: string;
  execution_ready: boolean;
  max_repair_iterations: number;
  nodes: WorkflowNodeSpec[];
  edges: WorkflowEdgeSpec[];
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
    request_id?: string | null;
  };
}

