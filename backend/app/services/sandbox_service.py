"""Docker sandbox policy and execution interface (implemented in Phase 5)."""

from __future__ import annotations

from pydantic import BaseModel

from app.core.config import Settings


class SandboxPolicy(BaseModel):
    enabled: bool
    image: str
    memory_limit: str
    cpu_limit: float
    timeout_seconds: int
    network_disabled: bool
    read_only_root_fs: bool = True
    drop_all_capabilities: bool = True
    non_root_user: bool = True


def get_sandbox_status(settings: Settings) -> dict[str, object]:
    policy = SandboxPolicy(
        enabled=settings.sandbox_enabled,
        image=settings.sandbox_image,
        memory_limit=settings.sandbox_memory_limit,
        cpu_limit=settings.sandbox_cpu_limit,
        timeout_seconds=settings.sandbox_timeout_seconds,
        network_disabled=settings.sandbox_network_disabled,
    )
    return {
        "configured": settings.sandbox_enabled,
        "adapter_implemented": False,
        "policy": policy.model_dump(),
    }

