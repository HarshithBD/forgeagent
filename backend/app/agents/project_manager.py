"""Project Manager Agent: requirement analysis, scoping, and task breakdown."""

from __future__ import annotations

from pydantic import BaseModel, Field

from app.agents.base import (
    AgentExecutionContext,
    AgentMetadata,
    AgentResult,
    BaseAgent,
)
from app.db.models import AgentRole


class ProjectManagerInput(BaseModel):
    project_name: str
    raw_requirement: str
    tech_stack: list[str] = Field(default_factory=list)


class EngineeringTaskSpec(BaseModel):
    task_id: str
    title: str
    description: str
    acceptance_criteria: list[str] = Field(default_factory=list)
    priority: str = "medium"


class ProjectManagerOutput(BaseModel):
    summary: str
    functional_requirements: list[str] = Field(default_factory=list)
    non_functional_requirements: list[str] = Field(default_factory=list)
    assumptions: list[str] = Field(default_factory=list)
    tasks: list[EngineeringTaskSpec] = Field(default_factory=list)
    clarifying_questions: list[str] = Field(default_factory=list)


class ProjectManagerAgent(BaseAgent[ProjectManagerInput, ProjectManagerOutput]):
    metadata = AgentMetadata(
        role=AgentRole.PROJECT_MANAGER,
        name="Project Manager Agent",
        phase_order=1,
        description="Translates natural-language requirements into structured specifications and prioritized engineering tasks.",
        responsibilities=[
            "Parse natural-language requirement prompts",
            "Extract functional and non-functional requirements",
            "Define acceptance criteria and implementation tasks",
            "Flag ambiguities or missing decisions",
        ],
        input_schema_name="ProjectManagerInput",
        output_schema_name="ProjectManagerOutput",
    )

    async def run(
        self, payload: ProjectManagerInput, context: AgentExecutionContext
    ) -> AgentResult[ProjectManagerOutput]:
        return self.safe_not_implemented_result(
            "ProjectManagerAgent execution requires Phase 3 LLM provider integration."
        )

