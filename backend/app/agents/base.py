"""Base contract shared by all specialized ForgePilot AI agents."""

from __future__ import annotations

from abc import ABC, abstractmethod
from datetime import datetime, timezone
from enum import Enum
from typing import Any, Generic, TypeVar

from pydantic import BaseModel, Field

from app.db.models import AgentExecutionStatus, AgentRole

InputT = TypeVar("InputT", bound=BaseModel)
OutputT = TypeVar("OutputT", bound=BaseModel)


class AgentImplementationStatus(str, Enum):
    CONTRACT_READY = "contract_ready"
    IMPLEMENTED = "implemented"


class AgentMetadata(BaseModel):
    """Static definition surfaced to the API and workflow visualizer."""

    role: AgentRole
    name: str
    phase_order: int
    description: str
    responsibilities: list[str]
    input_schema_name: str
    output_schema_name: str
    requires_sandbox: bool = False
    requires_approval_gate: bool = False
    implementation_status: AgentImplementationStatus = AgentImplementationStatus.CONTRACT_READY


class AgentExecutionContext(BaseModel):
    """Runtime metadata passed into every agent execution."""

    workflow_run_id: str
    project_id: str
    attempt: int = 1
    llm_provider: str = "unconfigured"
    llm_model: str = ""


class AgentResult(BaseModel, Generic[OutputT]):
    """Normalized execution result envelope with status and error tracking."""

    agent_role: AgentRole
    status: AgentExecutionStatus
    output: OutputT | None = None
    error_message: str | None = None
    duration_ms: int = 0
    started_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: datetime | None = None
    telemetry: dict[str, Any] = Field(default_factory=dict)


class BaseAgent(ABC, Generic[InputT, OutputT]):
    """Abstract base class for every specialized engineering agent."""

    metadata: AgentMetadata

    @abstractmethod
    async def run(
        self, payload: InputT, context: AgentExecutionContext
    ) -> AgentResult[OutputT]:
        """Execute the agent step and return a structured result envelope."""

    def safe_not_implemented_result(self, detail: str) -> AgentResult[OutputT]:
        """Return a deterministic failure/skipped envelope when LLM execution is pending."""
        return AgentResult(
            agent_role=self.metadata.role,
            status=AgentExecutionStatus.SKIPPED,
            error_message=detail,
            completed_at=datetime.now(timezone.utc),
            telemetry={"implementation_status": self.metadata.implementation_status.value},
        )

