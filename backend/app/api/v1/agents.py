"""Agent registry and workflow graph topology endpoints."""

from __future__ import annotations

from fastapi import APIRouter

from app.agents.base import AgentMetadata
from app.agents.registry import list_agent_metadata
from app.orchestration.graph import WorkflowGraphSpec, get_engineering_workflow_graph

router = APIRouter(tags=["agents"])


@router.get("/agents", response_model=list[AgentMetadata])
def list_agents() -> list[AgentMetadata]:
    """Return metadata and typed contract info for all 7 specialized AI agents."""
    return list_agent_metadata()


@router.get("/workflows/graph", response_model=WorkflowGraphSpec)
def get_workflow_graph() -> WorkflowGraphSpec:
    """Return the canonical LangGraph multi-agent pipeline topology."""
    return get_engineering_workflow_graph()

