import os
import secrets
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


def _parse_origins(raw: Optional[str]) -> List[str]:
    origins: List[str] = []
    if not raw:
        origins = [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:8000",
            "http://127.0.0.1:8000",
        ]
    else:
        origins = [origin.strip() for origin in raw.split(",") if origin.strip() and origin.strip() != "*"]

    for env_host in (os.getenv("VERCEL_URL"), os.getenv("VERCEL_PROJECT_PRODUCTION_URL")):
        if env_host:
            https_origin = f"https://{env_host.strip()}"
            if https_origin not in origins:
                origins.append(https_origin)
    return origins


def _resolve_database_url() -> str:
    raw = os.getenv("DATABASE_URL")
    if raw:
        # SQLAlchemy 2.0 requires postgresql:// instead of legacy postgres://
        if raw.startswith("postgres://"):
            return raw.replace("postgres://", "postgresql://", 1)
        return raw
    # On Vercel serverless without external Postgres configured yet, /tmp is writable
    if os.getenv("VERCEL") == "1":
        return "sqlite:////tmp/safar.db"
    return "sqlite:///./safar.db"


class Settings(BaseSettings):
    PROJECT_NAME: str = "Safar"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # Signing secret — MUST be set via SECRET_KEY env var in production
    SECRET_KEY: str = os.getenv(
        "SECRET_KEY",
        "safar-prod-ephemeral-" + secrets.token_hex(24)
        if os.getenv("ENVIRONMENT", "development").lower() == "production"
        else "safar-super-secret-key-change-in-production-2026"
    )
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", str(60 * 24 * 7)))
    ALGORITHM: str = "HS256"

    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development").lower()
    DEBUG: bool = os.getenv("DEBUG", "False").lower() in ("true", "1")
    SERVE_FRONTEND: bool = os.getenv("SERVE_FRONTEND", "False").lower() in ("true", "1")
    APP_PUBLIC_URL: str = os.getenv("APP_PUBLIC_URL", "http://localhost:3000")

    # Database
    DATABASE_URL: str = _resolve_database_url()

    # Strict CORS origins (never wildcard '*' with credentials)
    BACKEND_CORS_ORIGINS: List[str] = _parse_origins(os.getenv("ALLOWED_ORIGINS"))

    # Email Delivery Configuration (Resend API or Standard SMTP e.g. Gmail / Brevo / SendGrid)
    RESEND_API_KEY: Optional[str] = os.getenv("RESEND_API_KEY", None)
    SMTP_HOST: Optional[str] = os.getenv("SMTP_HOST", None)
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER: Optional[str] = os.getenv("SMTP_USER", None)
    SMTP_PASS: Optional[str] = os.getenv("SMTP_PASS", None)
    SMTP_FROM: str = os.getenv("SMTP_FROM", "Safar Security <no-reply@safar.in>")

    # Live data providers (optional credentials)
    OPENWEATHER_API_KEY: Optional[str] = os.getenv("OPENWEATHER_API_KEY", None)
    MAPBOX_ACCESS_TOKEN: Optional[str] = os.getenv("MAPBOX_ACCESS_TOKEN", None)

    # Emergency services safety mode
    EMERGENCY_DISPATCH_ENABLED: bool = os.getenv("EMERGENCY_DISPATCH_ENABLED", "False").lower() in ("true", "1")
    DEFAULT_EMERGENCY_NUMBER: str = "112"

    model_config = SettingsConfigDict(case_sensitive=True, env_file=".env", extra="ignore")

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT == "production"


settings = Settings()
