"""Requirement API schemas."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from app.db.models import RequirementStatus


class RequirementCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    raw_prompt: str = Field(min_length=10, max_length=20000)
    priority: Literal["low", "medium", "high", "critical"] = "medium"


class RequirementRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    project_id: str
    title: str
    raw_prompt: str
    structured_spec: dict[str, Any]
    priority: str
    status: RequirementStatus
    created_at: datetime
    updated_at: datetime

