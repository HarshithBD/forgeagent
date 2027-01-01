"""Project and requirement business logic service."""

from __future__ import annotations

import re

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.db.models import AuditLog, Project, ProjectStatus, Requirement
from app.schemas.project import ProjectCreate, ProjectUpdate
from app.schemas.requirement import RequirementCreate


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "project"


class ProjectService:
    """Handles persistence and business rules for projects and requirements."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def list_projects(self, *, status: ProjectStatus | None = None, limit: int = 50, offset: int = 0) -> tuple[list[Project], int]:
        base_query = select(Project)
        count_query = select(func.count(Project.id))
        if status is not None:
            base_query = base_query.where(Project.status == status)
            count_query = count_query.where(Project.status == status)

        total = self.db.execute(count_query).scalar_one()
        items = list(
            self.db.execute(
                base_query.order_by(Project.created_at.desc()).offset(offset).limit(limit)
            ).scalars()
        )
        return items, total

    def get_project(self, project_id: str) -> Project:
        project = self.db.get(Project, project_id)
        if project is None:
            raise NotFoundError("Project", project_id)
        return project

    def create_project(self, payload: ProjectCreate) -> Project:
        slug = _slugify(payload.name)
        existing = self.db.execute(select(Project).where(Project.slug == slug)).scalar_one_or_none()
        if existing is not None:
            raise ConflictError(
                f"A project with slug '{slug}' already exists.",
                details={"slug": slug},
            )

        project = Project(
            name=payload.name.strip(),
            slug=slug,
            description=payload.description.strip(),
            tech_stack=payload.tech_stack,
            repository_url=payload.repository_url,
            default_branch=payload.default_branch,
            status=ProjectStatus.DRAFT,
        )
        self.db.add(project)
        self.db.flush()

        self.db.add(
            AuditLog(
                project_id=project.id,
                action="project.created",
                details={"name": project.name, "slug": project.slug},
            )
        )
        self.db.commit()
        self.db.refresh(project)
        return project

    def update_project(self, project_id: str, payload: ProjectUpdate) -> Project:
        project = self.get_project(project_id)
        updates = payload.model_dump(exclude_unset=True)
        for field, value in updates.items():
            setattr(project, field, value)

        self.db.add(
            AuditLog(
                project_id=project.id,
                action="project.updated",
                details={"fields": sorted(updates.keys())},
            )
        )
        self.db.commit()
        self.db.refresh(project)
        return project

    def delete_project(self, project_id: str) -> None:
        project = self.get_project(project_id)
        self.db.add(
            AuditLog(
                project_id=project.id,
                action="project.deleted",
                details={"slug": project.slug},
            )
        )
        self.db.delete(project)
        self.db.commit()

    def list_requirements(self, project_id: str) -> list[Requirement]:
        self.get_project(project_id)
        stmt = (
            select(Requirement)
            .where(Requirement.project_id == project_id)
            .order_by(Requirement.created_at.desc())
        )
        return list(self.db.execute(stmt).scalars())

    def create_requirement(self, project_id: str, payload: RequirementCreate) -> Requirement:
        project = self.get_project(project_id)
        requirement = Requirement(
            project_id=project.id,
            title=payload.title.strip(),
            raw_prompt=payload.raw_prompt.strip(),
            priority=payload.priority,
        )
        self.db.add(requirement)
        self.db.flush()

        self.db.add(
            AuditLog(
                project_id=project.id,
                action="requirement.submitted",
                details={"requirement_id": requirement.id, "title": requirement.title},
            )
        )
        self.db.commit()
        self.db.refresh(requirement)
        return requirement

    def count_summary(self) -> dict[str, int]:
        project_count = self.db.execute(select(func.count(Project.id))).scalar_one()
        requirement_count = self.db.execute(select(func.count(Requirement.id))).scalar_one()
        return {
            "projects": project_count,
            "requirements": requirement_count,
        }

