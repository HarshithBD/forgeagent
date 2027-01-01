"""Foundation API integration tests for ForgePilot AI."""

from __future__ import annotations

from fastapi.testclient import TestClient


def test_health_and_readiness(client: TestClient) -> None:
    health = client.get("/api/v1/health")
    assert health.status_code == 200
    body = health.json()
    assert body["status"] == "ok"
    assert body["service"] == "ForgePilot AI"
    assert "x-request-id" in health.headers

    ready = client.get("/api/v1/health/ready")
    assert ready.status_code == 200
    assert ready.json()["status"] == "ready"
    assert ready.json()["database"]["connected"] is True


def test_system_status_reports_honest_capabilities(client: TestClient) -> None:
    res = client.get("/api/v1/system/status")
    assert res.status_code == 200
    data = res.json()
    assert data["counts"]["registered_agents"] == 7
    assert data["orchestration"]["engine"] == "langgraph"
    assert data["orchestration"]["graph_defined"] is True
    assert data["orchestration"]["execution_ready"] is False
    assert data["llm"]["adapter_implemented"] is False
    assert data["sandbox"]["adapter_implemented"] is False
    assert data["github"]["adapter_implemented"] is False


def test_agents_registry_and_workflow_graph(client: TestClient) -> None:
    agents_res = client.get("/api/v1/agents")
    assert agents_res.status_code == 200
    agents = agents_res.json()
    assert len(agents) == 7
    roles = [a["role"] for a in agents]
    assert roles == [
        "project_manager",
        "architect",
        "developer",
        "code_reviewer",
        "testing",
        "debugging",
        "documentation",
    ]

    graph_res = client.get("/api/v1/workflows/graph")
    assert graph_res.status_code == 200
    graph = graph_res.json()
    assert graph["graph_id"] == "forgepilot-core-v1"
    assert any(node["id"] == "human_approval" for node in graph["nodes"])
    assert any(edge["conditional"] for edge in graph["edges"])


def test_project_crud_and_requirements_flow(client: TestClient) -> None:
    # Create
    create_res = client.post(
        "/api/v1/projects",
        json={
            "name": "Invoice Flow API",
            "description": "Automated billing service",
            "tech_stack": ["Python", "FastAPI", "PostgreSQL"],
        },
    )
    assert create_res.status_code == 201
    project = create_res.json()
    project_id = project["id"]
    assert project["slug"] == "invoice-flow-api"
    assert project["status"] == "draft"

    # Duplicate slug conflict
    dup_res = client.post(
        "/api/v1/projects",
        json={"name": "Invoice Flow API"},
    )
    assert dup_res.status_code == 409
    assert dup_res.json()["error"]["code"] == "conflict"

    # List
    list_res = client.get("/api/v1/projects")
    assert list_res.status_code == 200
    assert list_res.json()["total"] == 1

    # Update
    patch_res = client.patch(
        f"/api/v1/projects/{project_id}",
        json={"status": "planning", "description": "Updated billing service"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "planning"

    # Create & list requirement
    req_res = client.post(
        f"/api/v1/projects/{project_id}/requirements",
        json={
            "title": "PDF Invoice Generation",
            "raw_prompt": "Build an endpoint that generates downloadable PDF invoices with tax breakdown.",
            "priority": "high",
        },
    )
    assert req_res.status_code == 201
    assert req_res.json()["priority"] == "high"

    reqs_res = client.get(f"/api/v1/projects/{project_id}/requirements")
    assert reqs_res.status_code == 200
    assert len(reqs_res.json()) == 1

    # Delete
    del_res = client.delete(f"/api/v1/projects/{project_id}")
    assert del_res.status_code == 204

    # Not found after delete
    missing_res = client.get(f"/api/v1/projects/{project_id}")
    assert missing_res.status_code == 404
    assert missing_res.json()["error"]["code"] == "not_found"


def test_validation_error_envelope(client: TestClient) -> None:
    res = client.post("/api/v1/projects", json={"name": "x"})
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "validation_error"

