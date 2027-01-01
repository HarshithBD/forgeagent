"""Application configuration loaded strictly from environment variables."""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
ROOT_DIR = BACKEND_DIR.parent


class Settings(BaseSettings):
    """Typed runtime settings for ForgePilot AI backend."""

    model_config = SettingsConfigDict(
        env_file=(str(ROOT_DIR / ".env"), str(BACKEND_DIR / ".env")),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    # Application
    app_name: str = "ForgePilot AI"
    app_version: str = "0.1.0"
    app_env: Literal["development", "staging", "production", "test"] = "development"
    app_debug: bool = True
    api_v1_prefix: str = "/api/v1"
    log_level: str = "INFO"
    log_format: Literal["console", "json"] = "console"

    # Server
    backend_host: str = "127.0.0.1"
    backend_port: int = 8000
    cors_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:5173", "http://127.0.0.1:5173"]
    )

    # Database
    database_url: str = "sqlite:///./forgepilot_dev.db"
    pgvector_enabled: bool = False
    embedding_dimension: int = 1536

    # Redis (Phase 4+)
    redis_url: str = "redis://localhost:6379/0"

    # Security (Phase 2 — never hardcode real secrets)
    jwt_secret_key: str = ""
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # Configurable LLM Provider (Phase 3+)
    llm_provider: Literal["openai", "anthropic", "gemini", "ollama", "unconfigured"] = (
        "unconfigured"
    )
    llm_model: str = ""
    llm_api_key: str = ""
    llm_base_url: str = ""

    # Docker Sandbox (Phase 5)
    sandbox_enabled: bool = False
    sandbox_image: str = "python:3.11-slim"
    sandbox_memory_limit: str = "512m"
    sandbox_cpu_limit: float = 1.0
    sandbox_timeout_seconds: int = 60
    sandbox_network_disabled: bool = True

    # GitHub Integration (Phase 6)
    github_app_id: str = ""
    github_client_id: str = ""
    github_client_secret: str = ""
    github_token: str = ""

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            stripped = value.strip()
            if stripped.startswith("["):
                import json

                parsed = json.loads(stripped)
                return [str(item).strip() for item in parsed]
            return [origin.strip() for origin in stripped.split(",") if origin.strip()]
        return value

    @property
    def is_postgres(self) -> bool:
        return self.database_url.startswith(("postgresql://", "postgresql+"))

    @property
    def is_llm_configured(self) -> bool:
        if self.llm_provider == "unconfigured":
            return False
        if self.llm_provider == "ollama":
            return bool(self.llm_base_url and self.llm_model)
        return bool(self.llm_api_key and self.llm_model)

    @property
    def is_github_configured(self) -> bool:
        return bool(self.github_token or (self.github_app_id and self.github_client_id))

    @property
    def is_auth_secret_configured(self) -> bool:
        return bool(self.jwt_secret_key and "replace-with" not in self.jwt_secret_key)


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()

