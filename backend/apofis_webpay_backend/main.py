"""Aplicación FastAPI principal con seguridad, CORS y rate limiting."""

import asyncio
import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from .config import get_settings
from .database import init_db, SessionLocal
from .routes import router
from .tasks import expire_stale_transactions

# ── Logging ──────────────────────────────────────────────────────────

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# ── Rate Limiter ─────────────────────────────────────────────────────

limiter = Limiter(key_func=get_remote_address)


def create_app() -> FastAPI:
    """Factory para crear la aplicación FastAPI."""
    settings = get_settings()

    app = FastAPI(
        title="APOFIS Webpay Backend",
        description="API para integración con Transbank Webpay Plus",
        version="1.0.0",
        docs_url="/docs" if settings.DEBUG else None,
        redoc_url="/redoc" if settings.DEBUG else None,
    )

    # ── Rate Limiting ────────────────────────────────────────────────
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

    # ── CORS ─────────────────────────────────────────────────────────
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type", "X-API-Token"],
        max_age=600,
    )

    # ── Middleware de seguridad ───────────────────────────────────────
    @app.middleware("http")
    async def security_headers(request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = (
            "max-age=31536000; includeSubDomains"
        )
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response

    # ── Eventos de inicio ────────────────────────────────────────────
    @app.on_event("startup")
    async def startup():
        logger.info("Inicializando base de datos...")
        init_db()
        logger.info(
            "Aplicación iniciada en modo: %s", settings.ENVIRONMENT
        )
        # Iniciar limpieza periódica de transacciones expiradas
        asyncio.create_task(_cleanup_loop())

    async def _cleanup_loop():
        """Ejecuta la limpieza de transacciones cada 5 minutos."""
        while True:
            await asyncio.sleep(300)  # 5 minutos
            try:
                db = SessionLocal()
                try:
                    count = expire_stale_transactions(db)
                    if count > 0:
                        logger.info("Limpieza periódica: %d transacciones expiradas", count)
                finally:
                    db.close()
            except Exception as e:
                logger.error("Error en limpieza periódica: %s", str(e))

    # ── Health check ─────────────────────────────────────────────────
    @app.get("/health", tags=["Health"])
    async def health():
        return {"status": "ok", "environment": settings.ENVIRONMENT}

    # ── Registrar rutas ──────────────────────────────────────────────
    app.include_router(router)

    return app


# Instancia por defecto para uvicorn
app = create_app()
