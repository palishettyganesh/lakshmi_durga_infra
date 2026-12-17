from functools import lru_cache
from pathlib import Path
from urllib.parse import urlsplit

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    app_name: str = "Lakshmi Durga Interiors API"
    environment: str = "development"
    db_host: str = "localhost"
    db_port: int = 3306
    db_name: str
    db_user: str
    db_password: str
    db_ssl_ca: str | None = None
    db_ssl_verify_identity: bool = True
    jwt_secret: str
    jwt_issuer: str = "lakshmi-durga-interiors"
    bootstrap_admin_email: str | None = None
    bootstrap_admin_password: str | None = None
    frontend_origins: str = ""
    cloudinary_cloud_name: str | None = None
    cloudinary_api_key: str | None = None
    cloudinary_api_secret: str | None = None

    @property
    def database_url(self) -> str:
        from urllib.parse import quote_plus
        return (
            f"mysql+pymysql://{quote_plus(self.db_user)}:{quote_plus(self.db_password)}"
            f"@{self.db_host}:{self.db_port}/{self.db_name}?charset=utf8mb4"
        )

    @property
    def database_connect_args(self) -> dict[str, object]:
        if not self.db_ssl_ca:
            return {}
        return {"ssl": {"ca": self.db_ssl_ca, "check_hostname": self.db_ssl_verify_identity}}

    @model_validator(mode="after")
    def validate_production_security(self):
        if self.environment.lower() not in {"production", "prod"}:
            return self

        problems = []
        if len(self.jwt_secret) < 32:
            problems.append("JWT_SECRET must contain at least 32 characters")
        if not self.frontend_origins.strip():
            problems.append("FRONTEND_ORIGINS must list the approved HTTPS frontend origins")
        else:
            origins = [origin.strip() for origin in self.frontend_origins.split(",") if origin.strip()]
            if any(
                urlsplit(origin).scheme != "https"
                or not urlsplit(origin).netloc
                or urlsplit(origin).path not in {"", "/"}
                for origin in origins
            ):
                problems.append("FRONTEND_ORIGINS must contain only HTTPS origins without paths")
        if not self.db_ssl_verify_identity or not self.db_ssl_ca:
            problems.append("Production database connections require a CA and identity verification")
        elif not Path(self.db_ssl_ca).is_file():
            problems.append("DB_SSL_CA must point to an existing CA certificate file")

        if problems:
            raise ValueError("; ".join(problems))
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
