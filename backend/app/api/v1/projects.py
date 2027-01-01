"""Project and requirement CRUD endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query, status

from app.api.deps import get_project_service
from app.db.models import ProjectStatus
from app.schemas.common import PaginatedResponse
from app.schemas.project import ProjectCreate, ProjectRead, ProjectUpdate
from app.schemas.requirement import RequirementCreate, RequirementRead
from app.services.project_service import ProjectService

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("", response_model=PaginatedResponse[ProjectRead])
def list_projects(
    status_filter: ProjectStatus | None = Query(default=None, alias="status"),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    service: ProjectService = Depends(get_project_service),
) -> PaginatedResponse[ProjectRead]:
    items, total = service.list_projects(status=status_filter, limit=limit, offset=offset)
    return PaginatedResponse(
        items=[ProjectRead.model_validate(item) for item in items],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.post("", response_model=ProjectRead, status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreate,
    service: ProjectService = Depends(get_project_service),
) -> ProjectRead:
    project = service.create_project(payload)
    return ProjectRead.model_validate(project)


@router.get("/{project_id}", response_model=ProjectRead)
def get_project(
    project_id: str,
    service: ProjectService = Depends(get_project_service),
) -> ProjectRead:
    return ProjectRead.model_validate(service.get_project(project_id))


@router.patch("/{project_id}", response_model=ProjectRead)
def update_project(
    project_id: str,
    payload: ProjectUpdate,
    service: ProjectService = Depends(get_project_service),
) -> ProjectRead:
    return ProjectRead.model_validate(service.update_project(project_id, payload))


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: str,
    service: ProjectService = Depends(get_project_service),
) -> None:
    service.delete_project(project_id)


@router.get("/{project_id}/requirements", response_model=list[RequirementRead])
def list_requirements(
    project_id: str,
    service: ProjectService = Depends(get_project_service),
) -> list[RequirementRead]:
    items = service.list_requirements(project_id)
    return [RequirementRead.model_validate(item) for item in items]


@router.post(
    "/{project_id}/requirements",
    response_model=RequirementRead,
    status_code=status.HTTP_201_CREATED,
)
def create_requirement(
    project_id: str,
    payload: RequirementCreate,
    service: ProjectService = Depends(get_project_service),
) -> RequirementRead:
    req = service.create_requirement(project_id, payload)
    return RequirementRead.model_validate(req)

