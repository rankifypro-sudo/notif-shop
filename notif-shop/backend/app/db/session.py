"""
اتصال دیتابیس — SQLAlchemy 2.x با connection pooling.
get_db به‌صورت dependency در endpointها تزریق می‌شود تا هر درخواست session خودش را ببندد.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base  # noqa: F401 (سازگاری import)
from app.core.config import settings

_connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}
_engine_kwargs = {}
if settings.DATABASE_URL.startswith("postgresql"):
    # برای Postgres: pool آماده برای production
    _engine_kwargs = {"pool_size": 10, "max_overflow": 20, "pool_pre_ping": True}

engine = create_engine(settings.DATABASE_URL, connect_args=_connect_args, **_engine_kwargs)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """Session درخواست جاری را می‌دهد و در پایان می‌بندد (حتی در خطا)."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
