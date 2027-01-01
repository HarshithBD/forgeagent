"""Debugging Agent: diagnoses failures and produces bounded repair plans."""

from __future__ import annotations

from pydantic import BaseModel, Field

from app.agents.base import (
    AgentExecutionContext,
    AgentMetadata,
    AgentResult,
    BaseAgent,
)
from app.agents.code_reviewer import ReviewFinding
from app.agents.testing import TestingOutput
from app.db.models import AgentRole


class DebuggingInput(BaseModel):
    review_findings: list[ReviewFinding] = Field(default_factory=list)
    test_report: TestingOutput | None = None
    repair_iteration: int = 1
    max_repair_iterations: int = 3


class DebuggingOutput(BaseModel):
    root_cause_analysis: str
    affected_files: list[str] = Field(default_factory=list)
    repair_instructions: str
    should_retry: bool = False
    escalation_reason: str | None = None


class DebuggingAgent(BaseAgent[DebuggingInput, DebuggingOutput]):
    metadata = AgentMetadata(
        role=AgentRole.DEBUGGING,
        name="Debugging Agent",
        phase_order=6,
        description="Analyzes review findings and sandbox test failures to propose controlled, bounded repairs.",
        responsibilities=[
            "Correlate stack traces and failing assertions to source files",
            "Produce minimal, targeted repair instructions",
            "Enforce maximum repair iteration budget",
            "Escalate to human approval when budget is exhausted",
        ],
        input_schema_name="DebuggingInput",
        output_schema_name="DebuggingOutput",
        requires_approval_gate=True,
    )

    async def run(
        self, payload: DebuggingInput, context: AgentExecutionContext
    ) -> AgentResult[DebuggingOutput]:
        return self.safe_not_implemented_result(
            "DebuggingAgent execution requires Phase 3/5 LLM and sandbox integration."
        )

