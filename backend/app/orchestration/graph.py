"""Declarative workflow graph topology for the 7-agent LangGraph pipeline."""

from __future__ import annotations

from pydantic import BaseModel

from app.db.models import AgentRole


class WorkflowNodeSpec(BaseModel):
    id: str
    label: str
    agent_role: AgentRole | None = None
    node_type: str  # start | agent | gate | end
    description: str
    phase_order: int


class WorkflowEdgeSpec(BaseModel):
    source: str
    target: str
    label: str = ""
    conditional: bool = False


class WorkflowGraphSpec(BaseModel):
    graph_id: str
    name: str
    engine: str
    execution_ready: bool
    max_repair_iterations: int
    nodes: list[WorkflowNodeSpec]
    edges: list[WorkflowEdgeSpec]


def get_engineering_workflow_graph() -> WorkflowGraphSpec:
    """Return the canonical multi-agent workflow DAG/cycle definition.

    Used by the frontend Workflow Visualizer now and compiled into a live
    LangGraph ``StateGraph`` in Phase 4.
    """
    return WorkflowGraphSpec(
        graph_id="forgepilot-core-v1",
        name="ForgePilot Autonomous Engineering Pipeline",
        engine="langgraph",
        execution_ready=False,
        max_repair_iterations=3,
        nodes=[
            WorkflowNodeSpec(
                id="start",
                label="Requirement Intake",
                node_type="start",
                description="Natural-language requirement submitted by developer.",
                phase_order=0,
            ),
            WorkflowNodeSpec(
                id=AgentRole.PROJECT_MANAGER.value,
                label="Project Manager",
                agent_role=AgentRole.PROJECT_MANAGER,
                node_type="agent",
                description="Analyzes requirement and creates structured tasks.",
                phase_order=1,
            ),
            WorkflowNodeSpec(
                id=AgentRole.ARCHITECT.value,
                label="Software Architect",
                agent_role=AgentRole.ARCHITECT,
                node_type="agent",
                description="Designs system modules, schema, and API contracts.",
                phase_order=2,
            ),
            WorkflowNodeSpec(
                id=AgentRole.DEVELOPER.value,
                label="Developer",
                agent_role=AgentRole.DEVELOPER,
                node_type="agent",
                description="Generates or patches source files.",
                phase_order=3,
            ),
            WorkflowNodeSpec(
                id=AgentRole.CODE_REVIEWER.value,
                label="Code Reviewer",
                agent_role=AgentRole.CODE_REVIEWER,
                node_type="agent",
                description="Audits security, correctness, and architecture conformance.",
                phase_order=4,
            ),
            WorkflowNodeSpec(
                id=AgentRole.TESTING.value,
                label="Testing (Docker Sandbox)",
                agent_role=AgentRole.TESTING,
                node_type="agent",
                description="Runs generated tests inside isolated Docker container.",
                phase_order=5,
            ),
            WorkflowNodeSpec(
                id=AgentRole.DEBUGGING.value,
                label="Debugging Agent",
                agent_role=AgentRole.DEBUGGING,
                node_type="agent",
                description="Diagnoses failures and plans bounded repair iterations.",
                phase_order=6,
            ),
            WorkflowNodeSpec(
                id=AgentRole.DOCUMENTATION.value,
                label="Documentation Agent",
                agent_role=AgentRole.DOCUMENTATION,
                node_type="agent",
                description="Generates README, API reference, and changelog.",
                phase_order=7,
            ),
            WorkflowNodeSpec(
                id="human_approval",
                label="Human Approval Gate",
                node_type="gate",
                description="Mandatory user sign-off before risky ops, GitHub push, or deploy.",
                phase_order=8,
            ),
            WorkflowNodeSpec(
                id="end",
                label="Export / Complete",
                node_type="end",
                description="Verified artifacts ready for download or approved PR.",
                phase_order=9,
            ),
        ],
        edges=[
            WorkflowEdgeSpec(source="start", target="project_manager"),
            WorkflowEdgeSpec(source="project_manager", target="architect"),
            WorkflowEdgeSpec(source="architect", target="developer"),
            WorkflowEdgeSpec(source="developer", target="code_reviewer"),
            WorkflowEdgeSpec(
                source="code_reviewer",
                target="testing",
                label="approved",
                conditional=True,
            ),
            WorkflowEdgeSpec(
                source="code_reviewer",
                target="debugging",
                label="findings",
                conditional=True,
            ),
            WorkflowEdgeSpec(
                source="testing",
                target="documentation",
                label="pass",
                conditional=True,
            ),
            WorkflowEdgeSpec(
                source="testing",
                target="debugging",
                label="fail",
                conditional=True,
            ),
            WorkflowEdgeSpec(
                source="debugging",
                target="developer",
                label="retry (< max)",
                conditional=True,
            ),
            WorkflowEdgeSpec(
                source="debugging",
                target="human_approval",
                label="escalate",
                conditional=True,
            ),
            WorkflowEdgeSpec(source="documentation", target="human_approval"),
            WorkflowEdgeSpec(
                source="human_approval",
                target="end",
                label="approved",
                conditional=True,
            ),
        ],
    )

