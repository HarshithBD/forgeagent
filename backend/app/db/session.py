"""SQLAlchemy engine, session lifecycle, and database health diagnostics."""

from __future__ import annotations

from collections.abc import Generator
from typing import Any

from sqlalchemy import Engine, create_engine, event, text
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings
from app.core.logging import get_logger
from app.db.base import Base

logger = get_logger(__name__)

_engine: Engine | None = None
_SessionLocal: sessionmaker[Session] | None = None


def build_engine(database_url: str) -> Engine:
    """Build a configured SQLAlchemy engine for PostgreSQL or SQLite."""
    is_sqlite = database_url.startswith("sqlite")
    connect_args: dict[str, Any] = {"check_same_thread": False} if is_sqlite else {}
    engine_kwargs: dict[str, Any] = {
        "pool_pre_ping": True,
        "connect_args": connect_args,
        "future": True,
    }
    if not is_sqlite:
        engine_kwargs.update(pool_size=10, max_overflow=20, pool_recycle=1800)

    engine = create_engine(database_url, **engine_kwargs)

    if is_sqlite:

        @event.listens_for(engine, "connect")
        def _enable_sqlite_fks(dbapi_conn: Any, _record: Any) -> None:
            cursor = dbapi_conn.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()

    return engine


def init_db_engine(database_url: str | None = None) -> Engine:
    """Initialize global engine and sessionmaker (idempotent unless overridden)."""
    global _engine, _SessionLocal
    url = database_url or get_settings().database_url
    _engine = build_engine(url)
    _SessionLocal = sessionmaker(bind=_engine, autoflush=False, autocommit=False, future=True)
    return _engine


def get_engine() -> Engine:
    """Return active SQLAlchemy engine, initializing lazily from settings."""
    if _engine is None:
        return init_db_engine()
    return _engine


def get_session_factory() -> sessionmaker[Session]:
    """Return active sessionmaker, initializing lazily from settings."""
    if _SessionLocal is None:
        init_db_engine()
    assert _SessionLocal is not None
    return _SessionLocal


def create_schema_if_needed() -> None:
    """Create tables directly (convenience helper for local SQLite dev/tests).

    Production PostgreSQL environments must run Alembic migrations instead.
    """
    from app.db import models  # noqa: F401

    Base.metadata.create_all(bind=get_engine())


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a scoped SQLAlchemy session."""
    session = get_session_factory()()
    try:
        yield session
    finally:
        session.close()


def check_db_health() -> dict[str, Any]:
    """Verify database connectivity and inspect dialect / pgvector availability."""
    engine = get_engine()
    dialect = engine.dialect.name
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
            pgvector_available = False
            if dialect == "postgresql":
                row = conn.execute(
                    text("SELECT 1 FROM pg_extension WHERE extname = 'vector'")
                ).first()
                pgvector_available = row is not None
        return {
            "connected": True,
            "dialect": dialect,
            "pgvector_available": pgvector_available,
            "detail": (
                "PostgreSQL connected with pgvector enabled."
                if pgvector_available
                else (
                    "PostgreSQL connected; pgvector extension not installed yet."
                    if dialect == "postgresql"
                    else "SQLite dev database connected (pgvector requires PostgreSQL)."
                )
            ),
        }
    except Exception as exc:
        logger.error("database_health_check_failed", error=str(exc), dialect=dialect)
        return {
            "connected": False,
            "dialect": dialect,
            "pgvector_available": False,
            "detail": f"Database connection failed: {exc.__class__.__name__}",
        }

