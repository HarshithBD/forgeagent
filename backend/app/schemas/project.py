"""Project API schemas."""

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.db.models import ProjectStatus


class ProjectCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    description: str = Field(default="", max_length=4000)
    tech_stack: list[str] = Field(default_factory=list, max_length=20)
    repository_url: str | None = Field(default=None, max_length=500)
    default_branch: str = Field(default="main", min_length=1, max_length=100)


class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=4000)
    tech_stack: list[str] | None = Field(default=None, max_length=20)
    status: ProjectStatus | None = None
    repository_url: str | None = Field(default=None, max_length=500)
    default_branch: str | None = Field(default=None, min_length=1, max_length=100)


class ProjectRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    slug: str
    description: str
    tech_stack: list[str]
    status: ProjectStatus
    repository_url: str | None
    default_branch: str
    created_at: datetime
    updated_at: datetime

