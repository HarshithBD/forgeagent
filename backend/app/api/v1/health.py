"""Health, readiness, and system diagnostic endpoints."""

from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.agents.registry import AGENT_REGISTRY
from app.api.deps import get_app_settings
from app.core.config import Settings
from app.db.session import check_db_health, get_db
from app.schemas.common import (
    DatabaseHealth,
    HealthResponse,
    ReadinessResponse,
    SystemStatusResponse,
    SystemSummaryCounts,
)
from app.services.github_service import get_github_status
from app.services.llm_provider import get_llm_status
from app.services.project_service import ProjectService
from app.services.sandbox_service import get_sandbox_status

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check(settings: Settings = Depends(get_app_settings)) -> HealthResponse:
    """Liveness probe confirming API process is responsive."""
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        timestamp=datetime.now(timezone.utc),
    )


@router.get("/health/ready", response_model=ReadinessResponse)
def readiness_check(response: Response) -> ReadinessResponse:
    """Readiness probe verifying database connectivity."""
    db_info = DatabaseHealth(**check_db_health())
    if not db_info.connected:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return ReadinessResponse(status="not_ready", database=db_info)
    return ReadinessResponse(status="ready", database=db_info)


@router.get("/system/status", response_model=SystemStatusResponse)
def system_status(
    settings: Settings = Depends(get_app_settings),
    db: Session = Depends(get_db),
) -> SystemStatusResponse:
    """Return honest capability matrix and infrastructure readiness flags."""
    db_info = DatabaseHealth(**check_db_health())
    counts_raw = {"projects": 0, "requirements": 0}
    if db_info.connected:
        counts_raw = ProjectService(db).count_summary()

    return SystemStatusResponse(
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        database=db_info,
        redis={
            "configured": bool(settings.redis_url),
            "connected": False,
            "adapter_implemented": False,
            "detail": "Redis worker queue integration scheduled for Phase 4.",
        },
        auth={
            "secret_configured": settings.is_auth_secret_configured,
            "adapter_implemented": False,
            "detail": "JWT/Argon2 user authentication scheduled for Phase 2.",
        },
        llm=get_llm_status(settings),
        sandbox=get_sandbox_status(settings),
        github=get_github_status(settings),
        orchestration={
            "engine": "langgraph",
            "graph_defined": True,
            "execution_ready": False,
            "detail": "Stateful 7-agent workflow topology defined; runtime execution scheduled for Phase 4.",
        },
        counts=SystemSummaryCounts(
            projects=counts_raw["projects"],
            requirements=counts_raw["requirements"],
            registered_agents=len(AGENT_REGISTRY),
        ),
    )

