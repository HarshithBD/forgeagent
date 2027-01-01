"""Software Architect Agent: system design, module layout, and API contracts."""

from __future__ import annotations

from pydantic import BaseModel, Field

from app.agents.base import (
    AgentExecutionContext,
    AgentMetadata,
    AgentResult,
    BaseAgent,
)
from app.agents.project_manager import ProjectManagerOutput
from app.db.models import AgentRole


class ArchitectInput(BaseModel):
    project_plan: ProjectManagerOutput
    tech_stack: list[str] = Field(default_factory=list)
    existing_files: list[str] = Field(default_factory=list)


class PlannedFileSpec(BaseModel):
    path: str
    purpose: str
    language: str = "text"


class ArchitectOutput(BaseModel):
    architecture_summary: str
    folder_structure: list[str] = Field(default_factory=list)
    data_models: list[str] = Field(default_factory=list)
    api_contracts: list[dict[str, str]] = Field(default_factory=list)
    planned_files: list[PlannedFileSpec] = Field(default_factory=list)
    risks: list[str] = Field(default_factory=list)


class ArchitectAgent(BaseAgent[ArchitectInput, ArchitectOutput]):
    metadata = AgentMetadata(
        role=AgentRole.ARCHITECT,
        name="Software Architect Agent",
        phase_order=2,
        description="Designs modular architecture, database schemas, file plans, and typed API contracts.",
        responsibilities=[
            "Design layered module boundaries",
            "Specify database entities and relationships",
            "Define typed REST/GraphQL API contracts",
            "Produce ordered file generation plan",
        ],
        input_schema_name="ArchitectInput",
        output_schema_name="ArchitectOutput",
    )

    async def run(
        self, payload: ArchitectInput, context: AgentExecutionContext
    ) -> AgentResult[ArchitectOutput]:
        return self.safe_not_implemented_result(
            "ArchitectAgent execution requires Phase 3 LLM provider integration."
        )

