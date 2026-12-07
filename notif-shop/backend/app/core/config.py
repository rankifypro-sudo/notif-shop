from pydantic_settings import BaseSettings
from pathlib import Path

class Settings(BaseSettings):
    PROJECT_NAME: str = "Notif Shop API"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"

    DATABASE_URL: str = "sqlite:///./notif.db"
    SECRET_KEY: str = "change-this-secret-key"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    ADMIN_EMAIL: str = "admin@notif-shop.ir"
    ADMIN_PASSWORD: str = "admin123456"

    UPLOAD_DIR: str = str(Path(__file__).parent.parent.parent / "uploads")

    class Config:
        env_file = ".env"

settings = Settings()
