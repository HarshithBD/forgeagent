"""Configurable LLM provider abstraction (implemented in Phase 3)."""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any

from pydantic import BaseModel

from app.core.config import Settings
from app.core.exceptions import ServiceUnavailableError


class LLMResponse(BaseModel):
    provider: str
    model: str
    content: str
    usage: dict[str, int] = {}
    raw_metadata: dict[str, Any] = {}


class BaseLLMProvider(ABC):
    """Provider-agnostic interface for OpenAI, Anthropic, Gemini, or Ollama."""

    @abstractmethod
    async def generate(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        temperature: float = 0.2,
    ) -> LLMResponse:
        """Invoke the configured LLM and return normalized text + usage."""


class UnconfiguredLLMProvider(BaseLLMProvider):
    """Fail-fast guard used until credentials and Phase 3 adapters are added."""

    async def generate(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        temperature: float = 0.2,
    ) -> LLMResponse:
        raise ServiceUnavailableError(
            "llm_provider",
            "No LLM provider is configured. Set LLM_PROVIDER, LLM_MODEL, and LLM_API_KEY in .env.",
        )


def get_llm_status(settings: Settings) -> dict[str, Any]:
    return {
        "provider": settings.llm_provider,
        "model": settings.llm_model or None,
        "configured": settings.is_llm_configured,
        "adapter_implemented": False,
        "supported_providers": ["openai", "anthropic", "gemini", "ollama"],
    }

