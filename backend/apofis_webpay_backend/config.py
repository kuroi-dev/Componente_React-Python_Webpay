from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Configuración de la aplicación cargada desde variables de entorno."""

    # Transbank
    COMMERCE_CODE: str = "597055555532"
    API_KEY: str = "579B532A7440BB0C9079DED94D31EA1615BACEB56610332264630D42D0A36B1C"
    ENVIRONMENT: str = "integration"  # "integration" | "production"

    # Token de autenticación API (compartido entre front y back)
    API_TOKEN: str = "apofis-webpay-default-token-change-me"

    # Base de datos
    DATABASE_URL: str = "sqlite:///./webpay_transactions.db"

    # CORS
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:5173"]

    # Rate limiting
    RATE_LIMIT: str = "10/minute"

    # App
    APP_HOST: str = "0.0.0.0"
    APP_PORT: int = 8000
    DEBUG: bool = False

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "case_sensitive": True,
    }


@lru_cache()
def get_settings() -> Settings:
    return Settings()
