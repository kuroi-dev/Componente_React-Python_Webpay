from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "sqlite:///./webpay.db"
    
    # Webpay Configuration
    WEBPAY_COMMERCE_CODE: str = "597055555532"  # Código de comercio de prueba
    WEBPAY_API_KEY: str = "579B532A7440BB0C9079DED94D31EA1615BACEB56610332264630D42D0A36B1C"
    WEBPAY_ENVIRONMENT: str = "integration"  # integration o production
    WEBPAY_RETURN_URL: str = "http://localhost:3000/payment/return"
    
    # API Configuration
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    SECRET_KEY: str = "your-secret-key-change-in-production"
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
