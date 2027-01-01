"""GitHub integration interface (implemented in Phase 6)."""

from __future__ import annotations

from app.core.config import Settings


def get_github_status(settings: Settings) -> dict[str, object]:
    return {
        "configured": settings.is_github_configured,
        "adapter_implemented": False,
        "approval_required_for_push": True,
    }

