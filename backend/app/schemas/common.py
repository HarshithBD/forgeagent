"""Common health, system status, and pagination schemas."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Generic, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    environment: str
    timestamp: datetime


class DatabaseHealth(BaseModel):
    connected: bool
    dialect: str
    pgvector_available: bool
    detail: str


class ReadinessResponse(BaseModel):
    status: str
    database: DatabaseHealth


class SystemSummaryCounts(BaseModel):
    projects: int
    requirements: int
    registered_agents: int


class SystemStatusResponse(BaseModel):
    service: str
    version: str
    environment: str
    database: DatabaseHealth
    redis: dict[str, Any]
    auth: dict[str, Any]
    llm: dict[str, Any]
    sandbox: dict[str, Any]
    github: dict[str, Any]
    orchestration: dict[str, Any]
    counts: SystemSummaryCounts
    phase: str = "Phase 1 — Foundation"


class PaginatedResponse(BaseModel, Generic[T]):
    items: list[T]
    total: int
    limit: int = Field(ge=1)
    offset: int = Field(ge=0)

