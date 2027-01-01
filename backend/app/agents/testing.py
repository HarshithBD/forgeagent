"""Testing Agent: generates and runs automated tests inside the Docker sandbox."""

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


class TestingInput(BaseModel):
    files: list[GeneratedFile] = Field(default_factory=list)
    test_command: str = "pytest"


class TestCaseResult(BaseModel):
    name: str
    passed: bool
    duration_ms: int = 0
    failure_detail: str | None = None


class TestingOutput(BaseModel):
    all_passed: bool
    total: int = 0
    passed: int = 0
    failed: int = 0
    exit_code: int | None = None
    stdout: str = ""
    stderr: str = ""
    results: list[TestCaseResult] = Field(default_factory=list)


class TestingAgent(BaseAgent[TestingInput, TestingOutput]):
    metadata = AgentMetadata(
        role=AgentRole.TESTING,
        name="Testing Agent",
        phase_order=5,
        description="Generates test suites and executes them inside isolated, resource-limited Docker sandboxes.",
        responsibilities=[
            "Generate unit and integration tests",
            "Execute tests only inside isolated Docker containers",
            "Capture exit codes, stdout, stderr, and test reports",
            "Trigger Debugging Agent on test failures",
        ],
        input_schema_name="TestingInput",
        output_schema_name="TestingOutput",
        requires_sandbox=True,
    )

    async def run(
        self, payload: TestingInput, context: AgentExecutionContext
    ) -> AgentResult[TestingOutput]:
        return self.safe_not_implemented_result(
            "TestingAgent execution requires Phase 5 Docker sandbox integration."
        )

