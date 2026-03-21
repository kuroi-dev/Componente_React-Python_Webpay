"""Dependencia de autenticación por API Token."""

import hmac
import logging

from fastapi import Depends, HTTPException, Security
from fastapi.security import APIKeyHeader

from .config import get_settings

logger = logging.getLogger(__name__)

# Header donde el frontend envía el token
_api_key_header = APIKeyHeader(name="X-API-Token", auto_error=False)


async def verify_api_token(
    api_token: str | None = Security(_api_key_header),
) -> str:
    """Valida que el request incluya un token válido en el header X-API-Token."""
    settings = get_settings()

    if not api_token:
        logger.warning("Request sin token de autenticación")
        raise HTTPException(
            status_code=401,
            detail="Token de autenticación requerido (header X-API-Token)",
        )

    # Comparación en tiempo constante para evitar timing attacks
    if not hmac.compare_digest(api_token, settings.API_TOKEN):
        logger.warning("Token de autenticación inválido")
        raise HTTPException(
            status_code=403,
            detail="Token de autenticación inválido",
        )

    return api_token
