"""Database connection and session management."""

import logging
from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings

logger = logging.getLogger(__name__)

database_url = settings.DATABASE_URL
if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql+asyncpg://", 1)
elif database_url.startswith("postgresql://"):
    database_url = database_url.replace("postgresql://", "postgresql+asyncpg://", 1)

# Async engine
engine = create_async_engine(
    database_url,
    echo=settings.DEBUG,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
)

# Session factory
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy models."""
    pass


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency that provides an async database session."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db():
    """Initialize database tables on startup."""
    from app.models import user, document, workflow_model, chat  # noqa: F401
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await seed_demo_users()
    logger.info("Database tables created/verified")


async def seed_demo_users():
    """Seed demo accounts when demo credentials are enabled."""
    if not settings.SEED_DEMO_USERS:
        return

    from sqlalchemy import select
    from app.core.security import get_password_hash
    from app.models.user import User, UserRole

    demo_users = (
        ("admin", "admin@enterprise.local", "Platform Admin", "Admin123!", UserRole.ADMIN, "Executive"),
        ("manager", "manager@enterprise.local", "Operations Manager", "Manager123!", UserRole.MANAGER, "Operations"),
        ("employee", "employee@enterprise.local", "Demo Employee", "Employee123!", UserRole.EMPLOYEE, "General"),
    )

    async with AsyncSessionLocal() as session:
        for username, email, full_name, password, role, department in demo_users:
            existing = await session.scalar(select(User).where(User.username == username))
            if existing:
                continue
            session.add(User(
                username=username,
                email=email,
                full_name=full_name,
                hashed_password=get_password_hash(password),
                role=role,
                department=department,
                is_active=True,
            ))
        await session.commit()
