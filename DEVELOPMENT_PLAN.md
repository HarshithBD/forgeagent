# ForgePilot AI — Development Plan

**Status:** Phase 1 Foundation Complete (see Section 8 for exact verification status)  
**Target:** Production-oriented Autonomous Multi-Agent Software Engineering Platform

---

## 1. System Architecture

ForgePilot AI separates presentation, orchestration/API, persistence, asynchronous execution, and untrusted code execution into strict boundaries:

```
┌──────────────────────────────────────────────────────────────────────┐
│                   React + TypeScript + Vite + Tailwind               │
│   Dashboard │ Projects │ Workflow Visualizer │ Workspace │ Runs      │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ Typed REST API (/api/v1) + SSE/WS (Phase 4)
┌───────────────────────────────▼──────────────────────────────────────┐
│                         FastAPI Backend                              │
│  ┌─────────────┐ ┌──────────────────┐ ┌───────────────────────────┐  │
│  │ Auth & RBAC │ │ Project Service  │ │ LangGraph Orchestrator    │  │
│  │  (Phase 2)  │ │   (Phase 1 ✓)    │ │ 7 Modular Agents + Gates  │  │
│  └─────────────┘ └──────────────────┘ └─────────────┬─────────────┘  │
│                                                     │                │
│  ┌──────────────────┐ ┌──────────────────┐ ┌────────▼─────────────┐  │
│  │ LLM Provider API │ │ GitHub Service   │ │ Docker Sandbox Mgr   │  │
│  │ (Phase 3)        │ │ (Phase 6)        │ │ (Phase 5, isolated)  │  │
│  └──────────────────┘ └──────────────────┘ └──────────────────────┘  │
└───────┬──────────────────────────┬───────────────────────────────────┘
        │                          │
┌───────▼──────────────────┐  ┌────▼──────────────────────────┐
│ PostgreSQL 16 + pgvector │  │ Redis 7 (Queue + Pub/Sub)     │
│ Core schema + embeddings │  │ Background runs + live logs   │
└──────────────────────────┘  └───────────────────────────────┘
```

### Security & Safety Principles
1. **No hardcoded secrets:** All keys, DSNs, and tokens come exclusively from environment variables (`.env.example`).
2. **Isolated code execution:** Generated code and tests run only inside ephemeral Docker containers with `--network=none`, `--read-only`, `--cap-drop=ALL`, non-root user, CPU/memory limits, and execution timeouts.
3. **Human-in-the-loop approval gates:** Risky operations, repair loop escalation beyond `max_repair_iterations`, GitHub pushes/PRs, and deployments require explicit user approval (`approval_requests`).
4. **Structured errors & observability:** Unified JSON error envelope with `request_id` correlation via `structlog`.

---

## 2. Folder Structure

```
.
├── .env.example
├── .gitignore
├── DEVELOPMENT_PLAN.md
├── infra/
│   ├── docker-compose.yml              # PostgreSQL (pgvector:pg16) + Redis 7
│   └── postgres/init.sql               # Enables vector & pgcrypto extensions
├── backend/
│   ├── pyproject.toml                  # Dependency groups & pytest/ruff config
│   ├── requirements.txt                # Pinned Phase 1 dependencies
│   ├── alembic.ini
│   ├── alembic/
│   │   ├── env.py
│   │   ├── script.py.mako
│   │   └── versions/0001_initial_foundation.py
│   ├── app/
│   │   ├── main.py                     # FastAPI factory, lifespan, CORS, middleware
│   │   ├── core/                       # config.py, logging.py, exceptions.py
│   │   ├── db/                         # base.py, session.py, models.py
│   │   ├── schemas/                    # common.py, project.py, requirement.py
│   │   ├── api/v1/                     # health.py, projects.py, agents.py, router.py
│   │   ├── agents/                     # base.py, registry.py + 7 modular agents
│   │   ├── orchestration/              # state.py, graph.py (LangGraph topology)
│   │   └── services/                   # project_service.py, llm_provider.py, sandbox_service.py, github_service.py
│   └── tests/                          # conftest.py, test_foundation.py
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts                  # Proxies /api -> http://127.0.0.1:8000
    └── src/
        ├── index.css                   # Tailwind v4 + dark developer theme tokens
        ├── types/api.ts                # Typed API contracts mirroring Pydantic schemas
        ├── lib/                        # api.ts, utils.ts
        ├── components/                 # layout/*, ui/*
        └── pages/                      # Dashboard, Projects, Workflow, Workspace, Runs, Settings
```

---

## 3. Dependencies

### Backend (`backend/pyproject.toml`)
- **Core (Phase 1 — installed):** `fastapi`, `uvicorn[standard]`, `pydantic`, `pydantic-settings`, `sqlalchemy>=2.0`, `alembic`, `python-dotenv`, `structlog`, `httpx`, `pytest`, `pytest-asyncio`
- **Postgres extra (Phase 1/2 deploy):** `psycopg[binary]`, `pgvector`
- **Auth extra (Phase 2):** `pyjwt[crypto]`, `pwdlib[argon2]`
- **Agents extra (Phase 3/4):** `langgraph`, `langchain-core` (+ chosen provider SDK)
- **Queue extra (Phase 4):** `redis`
- **Sandbox extra (Phase 5):** `docker`

### Frontend (`frontend/package.json`)
- **Core (Phase 1):** `react`, `react-dom`, `react-router-dom`, `lucide-react`
- **Build & Styling:** `vite`, `typescript`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`
- **Planned (Phase 4/5):** `@monaco-editor/react` (live code editor), `@xyflow/react` (zoomable graph canvas), `@xterm/xterm` (sandbox terminal stream)

---

## 4. Specialized AI Agent Contracts

| # | Agent Role | Input Schema | Output Schema | Special Constraints |
|---|---|---|---|---|
| 1 | `project_manager` | `ProjectManagerInput` | `ProjectManagerOutput` | Produces structured specs & prioritized tasks |
| 2 | `architect` | `ArchitectInput` | `ArchitectOutput` | Defines modules, DB models, API contracts, file plan |
| 3 | `developer` | `DeveloperInput` | `DeveloperOutput` | Generates/patches files; receives repair notes |
| 4 | `code_reviewer` | `CodeReviewerInput` | `CodeReviewerOutput` | Security & correctness findings; gates testing |
| 5 | `testing` | `TestingInput` | `TestingOutput` | Executes tests **only** inside Docker sandbox |
| 6 | `debugging` | `DebuggingInput` | `DebuggingOutput` | Bounded repair cycles (`max_repair_iterations=3`) |
| 7 | `documentation` | `DocumentationInput` | `DocumentationOutput` | Produces README, API docs, changelog |

---

## 5. API Contracts

### Implemented in Phase 1 (`/api/v1`)
| Method | Endpoint | Response | Notes |
|---|---|---|---|
| `GET` | `/api/v1/health` | `HealthResponse` | Liveness probe with `x-request-id` |
| `GET` | `/api/v1/health/ready` | `ReadinessResponse` | DB connectivity readiness probe (`503` if down) |
| `GET` | `/api/v1/system/status` | `SystemStatusResponse` | Honest live capability & readiness matrix |
| `GET` | `/api/v1/agents` | `list[AgentMetadata]` | Ordered registry of all 7 specialized agents |
| `GET` | `/api/v1/workflows/graph` | `WorkflowGraphSpec` | Canonical LangGraph pipeline DAG/repair cycles |
| `GET` | `/api/v1/projects` | `PaginatedResponse[ProjectRead]` | Supports `?status=&limit=&offset=` |
| `POST` | `/api/v1/projects` | `ProjectRead` (`201`) | Unique slug enforcement (`409` on conflict) |
| `GET` | `/api/v1/projects/{id}` | `ProjectRead` | `404` error envelope if missing |
| `PATCH` | `/api/v1/projects/{id}` | `ProjectRead` | Partial project update + audit log |
| `DELETE` | `/api/v1/projects/{id}` | `204 No Content` | Cascades requirements/runs/files |
| `GET` | `/api/v1/projects/{id}/requirements` | `list[RequirementRead]` | Lists project requirements newest-first |
| `POST` | `/api/v1/projects/{id}/requirements` | `RequirementRead` (`201`) | Persists natural-language requirement |

### Planned for Phases 2–7
- **Phase 2 (Auth):** `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `GET /api/v1/auth/me`
- **Phase 3 (LLM & Specs):** `POST /api/v1/requirements/{id}/analyze`, `GET /api/v1/settings/llm/test`
- **Phase 4 (Orchestration & Files):** `POST /api/v1/projects/{id}/runs`, `GET /api/v1/runs/{run_id}`, `GET /api/v1/runs/{run_id}/events` (SSE), `GET/PUT /api/v1/projects/{id}/files`
- **Phase 5 (Sandbox & Approvals):** `POST /api/v1/runs/{run_id}/test`, `GET /api/v1/approvals`, `POST /api/v1/approvals/{id}/decision`
- **Phase 6 (GitHub & Export):** `POST /api/v1/projects/{id}/github/connect`, `POST /api/v1/projects/{id}/github/pr` (requires approval), `GET /api/v1/projects/{id}/export` (zip)

### Unified Error Envelope
```json
{
  "error": {
    "code": "not_found | conflict | validation_error | service_unavailable | internal_error",
    "message": "Human-readable error description",
    "details": {},
    "request_id": "uuid"
  }
}
```

---

## 6. Database Schema (`0001_initial_foundation`)
- `users` — auth accounts & roles
- `projects` — project metadata, slug, tech stack (JSON), status, repository URL
- `requirements` — natural-language prompts, structured spec (JSON), priority, status
- `workflow_runs` — LangGraph run status, current agent, repair iteration counter, state snapshot
- `agent_executions` — per-agent attempts, status, input/output payloads, duration, errors
- `project_files` — generated source files keyed by `(project_id, path)` with SHA-256 digest
- `approval_requests` — human-in-the-loop gate records for risky actions
- `document_embeddings` — chunked retrieval store (`embedding_vector vector(1536)` + IVFFlat index on PostgreSQL with pgvector; portable `embedding_json` fallback on SQLite)
- `audit_logs` — immutable event log for project mutations, approvals, and external actions

---

## 7. Phased Implementation Milestones

| Phase | Milestone | Deliverable & Exit Criteria |
|---|---|---|
| **Phase 1** | **Foundation** | Separate frontend/backend, typed API contracts, DB models + Alembic migration, 7-agent interfaces, workflow topology, frontend↔backend live verification. *(Current)* |
| **Phase 2** | **Auth & Multi-Tenancy** | Argon2 password hashing, JWT access/refresh tokens, protected project ownership, login/register UI, PostgreSQL + pgvector container boot verified. |
| **Phase 3** | **Configurable LLM & RAG** | Concrete OpenAI/Anthropic/Gemini/Ollama adapters behind `BaseLLMProvider`, structured JSON outputs with retries, pgvector code/requirement indexing & retrieval. |
| **Phase 4** | **LangGraph Runtime & Workspace** | Compile `EngineeringWorkflowState` into live `langgraph.StateGraph`, Redis async worker queue, SSE live agent logs, Monaco code editor bound to `project_files`. |
| **Phase 5** | **Docker Sandbox & Repair Loops** | Ephemeral restricted Docker runner for `TestingAgent`, live terminal stream, bounded `DebuggingAgent → DeveloperAgent` repair loop, human approval gate UI. |
| **Phase 6** | **GitHub Integration & Export** | OAuth/token GitHub API adapter, diff preview & approval-gated branch/PR creation, zip project export, `DocumentationAgent` output viewer. |
| **Phase 7** | **Hardening & Deployment** | Rate limiting, security scans, Prometheus/OpenTelemetry metrics, full E2E CI pipeline, production Dockerfiles & deployment manifests. |

---

## 8. Phase 1 Foundation Status

- **Implemented & ready to verify:** FastAPI app, structured logging, error envelope, SQLAlchemy 2.0 models, Alembic migration `0001_initial_foundation`, 7-agent modular contracts/registry, LangGraph workflow graph topology, project & requirement CRUD API, dark developer React dashboard communicating live with backend.
- **Not yet implemented (explicitly flagged in UI & `/api/v1/system/status`):** JWT authentication, live LLM provider calls, Redis background worker execution, compiled LangGraph runtime execution, live Docker sandbox code execution, GitHub API operations, zip export.

