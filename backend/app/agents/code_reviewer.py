"""Code Reviewer Agent: static quality, maintainability, and security analysis."""

from __future__ import annotations

from pydantic import BaseModel, Field

from app.agents.base import (
    AgentExecutionContext,
    AgentMetadata,
    AgentResult,
    BaseAgent,
)
from app.agents.developer import GeneratedFile
from app.db.models import AgentRole


class ReviewFinding(BaseModel):
    severity: str  # critical | high | medium | low | info
    category: str  # security | correctness | maintainability | performance
    file_path: str
    line: int | None = None
    message: str
    recommendation: str


class CodeReviewerInput(BaseModel):
    files: list[GeneratedFile] = Field(default_factory=list)
    acceptance_criteria: list[str] = Field(default_factory=list)


class CodeReviewerOutput(BaseModel):
    approved: bool
    summary: str
    findings: list[ReviewFinding] = Field(default_factory=list)
    security_score: float = 0.0


class CodeReviewerAgent(BaseAgent[CodeReviewerInput, CodeReviewerOutput]):
    metadata = AgentMetadata(
        role=AgentRole.CODE_REVIEWER,
        name="Code Reviewer Agent",
        phase_order=4,
        description="Reviews generated code for correctness, architecture conformance, and security vulnerabilities.",
        responsibilities=[
            "Check for injection, secret leaks, and unsafe execution",
            "Validate adherence to typed contracts and conventions",
            "Score severity and emit actionable review findings",
            "Gate workflow progression to testing or repair",
        ],
        input_schema_name="CodeReviewerInput",
        output_schema_name="CodeReviewerOutput",
    )

    async def run(
        self, payload: CodeReviewerInput, context: AgentExecutionContext
    ) -> AgentResult[CodeReviewerOutput]:
        return self.safe_not_implemented_result(
            "CodeReviewerAgent execution requires Phase 3 LLM provider integration."
        )

