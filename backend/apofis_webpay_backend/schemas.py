"""Schemas Pydantic para validación de entrada/salida."""

from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


# ── Request Schemas ──────────────────────────────────────────────────

class CreateTransactionRequest(BaseModel):
    """Datos necesarios para crear una transacción."""

    buy_order: str = Field(
        ..., min_length=1, max_length=64, description="Orden de compra única"
    )
    session_id: str = Field(
        ..., min_length=1, max_length=64, description="ID de sesión"
    )
    amount: float = Field(..., gt=0, description="Monto a cobrar (CLP)")
    return_url: str = Field(
        ..., min_length=1, max_length=512, description="URL de retorno"
    )


class ConfirmTransactionRequest(BaseModel):
    """Datos necesarios para confirmar una transacción."""

    token: str = Field(
        ..., min_length=1, max_length=256, description="Token de la transacción"
    )


# ── Response Schemas ─────────────────────────────────────────────────

class CreateTransactionResponse(BaseModel):
    """Respuesta al crear una transacción."""

    token: str
    url: str


class ConfirmTransactionResponse(BaseModel):
    """Respuesta al confirmar una transacción."""

    status: str
    amount: float
    authorization_code: str
    buy_order: str
    session_id: str
    card_number: str
    transaction_date: str
    payment_type: str
    installments_number: int
    vci: str


class TransactionDetail(BaseModel):
    """Detalle completo de una transacción almacenada."""

    id: int
    buy_order: str
    session_id: str
    amount: float
    token: Optional[str] = None
    status: str
    authorization_code: Optional[str] = None
    card_number: Optional[str] = None
    transaction_date: Optional[datetime] = None
    payment_type: Optional[str] = None
    installments_number: Optional[int] = None
    vci: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ErrorResponse(BaseModel):
    """Respuesta de error estándar."""

    detail: str
