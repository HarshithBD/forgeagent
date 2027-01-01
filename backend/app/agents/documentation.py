"""Documentation Agent: produces README, API docs, and architecture notes."""

from __future__ import annotations

from pydantic import BaseModel, Field

from app.agents.architect import ArchitectOutput
from app.agents.base import (
    AgentExecutionContext,
    AgentMetadata,
    AgentResult,
    BaseAgent,
)
from app.agents.developer import GeneratedFile
from app.db.models import AgentRole


class DocumentationInput(BaseModel):
    project_name: str
    architecture: ArchitectOutput
    files: list[GeneratedFile] = Field(default_factory=list)


class DocumentationOutput(BaseModel):
    readme_markdown: str
    api_reference_markdown: str = ""
    changelog_entry: str = ""
    doc_files: list[GeneratedFile] = Field(default_factory=list)


class DocumentationAgent(BaseAgent[DocumentationInput, DocumentationOutput]):
    metadata = AgentMetadata(
        role=AgentRole.DOCUMENTATION,
        name="Documentation Agent",
        phase_order=7,
        description="Generates developer READMEs, API contract documentation, setup guides, and runbooks.",
        responsibilities=[
            "Generate accurate setup and usage documentation",
            "Document implemented API endpoints and schemas",
            "Summarize architecture decisions and limitations",
            "Prepare release/PR changelog summaries",
        ],
        input_schema_name="DocumentationInput",
        output_schema_name="DocumentationOutput",
    )

    async def run(
        self, payload: DocumentationInput, context: AgentExecutionContext
    ) -> AgentResult[DocumentationOutput]:
        return self.safe_not_implemented_result(
            "DocumentationAgent execution requires Phase 3 LLM provider integration."
        )

