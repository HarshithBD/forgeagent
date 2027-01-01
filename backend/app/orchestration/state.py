"""Typed LangGraph shared state definition for engineering workflows."""

from __future__ import annotations

from typing import Any, TypedDict


class EngineeringWorkflowState(TypedDict, total=False):
    """Stateful payload passed across LangGraph nodes.

    In Phase 4 this TypedDict directly backs ``langgraph.graph.StateGraph``.
    """

    workflow_run_id: str
    project_id: str
    project_name: str
    tech_stack: list[str]
    raw_requirement: str

    # Structured agent outputs
    project_plan: dict[str, Any] | None
    architecture: dict[str, Any] | None
    generated_files: list[dict[str, Any]]
    review_report: dict[str, Any] | None
    test_report: dict[str, Any] | None
    debug_plan: dict[str, Any] | None
    documentation: dict[str, Any] | None

    # Control flow & safety guardrails
    current_node: str
    repair_iteration: int
    max_repair_iterations: int
    awaiting_approval: bool
    approval_reason: str | None
    errors: list[str]
    completed: bool

