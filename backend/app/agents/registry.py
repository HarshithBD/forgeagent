"""Central registry for ForgePilot AI specialized agents."""

from __future__ import annotations

from app.agents.architect import ArchitectAgent
from app.agents.base import AgentMetadata, BaseAgent
from app.agents.code_reviewer import CodeReviewerAgent
from app.agents.debugging import DebuggingAgent
from app.agents.developer import DeveloperAgent
from app.agents.documentation import DocumentationAgent
from app.agents.project_manager import ProjectManagerAgent
from app.agents.testing import TestingAgent
from app.db.models import AgentRole

AGENT_REGISTRY: dict[AgentRole, BaseAgent] = {
    AgentRole.PROJECT_MANAGER: ProjectManagerAgent(),
    AgentRole.ARCHITECT: ArchitectAgent(),
    AgentRole.DEVELOPER: DeveloperAgent(),
    AgentRole.CODE_REVIEWER: CodeReviewerAgent(),
    AgentRole.TESTING: TestingAgent(),
    AgentRole.DEBUGGING: DebuggingAgent(),
    AgentRole.DOCUMENTATION: DocumentationAgent(),
}


def list_agent_metadata() -> list[AgentMetadata]:
    """Return all registered agents ordered by primary workflow sequence."""
    return sorted(
        (agent.metadata for agent in AGENT_REGISTRY.values()),
        key=lambda meta: meta.phase_order,
    )


def get_agent(role: AgentRole) -> BaseAgent:
    """Lookup an agent implementation by role."""
    return AGENT_REGISTRY[role]

