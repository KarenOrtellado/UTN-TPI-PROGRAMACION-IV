"""Configuracion: variables leidas de .env con pydantic-settings."""
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str = "sqlite:///./foodstore.db"
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    FRONTEND_ORIGIN: str = "http://localhost:5173"

    @field_validator("SECRET_KEY")
    @classmethod
    def clave_larga(cls, valor: str) -> str:
        if len(valor) < 32:
            raise ValueError("SECRET_KEY debe tener al menos 32 caracteres")
        return valor


settings = Settings()  # type: ignore[call-arg]
