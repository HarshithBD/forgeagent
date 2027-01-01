"""Developer Agent: generates and edits source files according to the blueprint."""

from __future__ import annotations

from pydantic import BaseModel, Field

from app.agents.architect import ArchitectOutput
from app.agents.base import (
    AgentExecutionContext,
    AgentMetadata,
    AgentResult,
    BaseAgent,
)
from app.db.models import AgentRole


class GeneratedFile(BaseModel):
    path: str
    language: str
    content: str
    operation: str = "create"  # create | update | delete


class DeveloperInput(BaseModel):
    architecture: ArchitectOutput
    target_files: list[str] = Field(default_factory=list)
    repair_instructions: str | None = None


class DeveloperOutput(BaseModel):
    summary: str
    files: list[GeneratedFile] = Field(default_factory=list)
    dependencies_added: list[str] = Field(default_factory=list)
    notes: list[str] = Field(default_factory=list)


class DeveloperAgent(BaseAgent[DeveloperInput, DeveloperOutput]):
    metadata = AgentMetadata(
        role=AgentRole.DEVELOPER,
        name="Developer Agent",
        phase_order=3,
        description="Implements application source code, configuration, and tests matching the approved architecture.",
        responsibilities=[
            "Generate typed, modular source files",
            "Apply targeted patches during repair loops",
            "Declare required dependencies explicitly",
            "Avoid hardcoded secrets and unsafe patterns",
        ],
        input_schema_name="DeveloperInput",
        output_schema_name="DeveloperOutput",
    )

    async def run(
        self, payload: DeveloperInput, context: AgentExecutionContext
    ) -> AgentResult[DeveloperOutput]:
        return self.safe_not_implemented_result(
            "DeveloperAgent execution requires Phase 3 LLM provider integration."
        )

