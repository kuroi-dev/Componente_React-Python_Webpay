"""Router de transacciones Webpay."""

import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .database import get_db
from .schemas import (
    CreateTransactionRequest,
    CreateTransactionResponse,
    ConfirmTransactionRequest,
    ConfirmTransactionResponse,
    ErrorResponse,
)
from .controllers import create_transaction, confirm_transaction

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Webpay"])


@router.post(
    "/create-transaction",
    response_model=CreateTransactionResponse,
    responses={400: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
    summary="Crear transacción Webpay",
    description="Genera un token y URL de Webpay para redirigir al usuario.",
)
async def create_transaction_endpoint(
    data: CreateTransactionRequest,
    db: Session = Depends(get_db),
) -> CreateTransactionResponse:
    try:
        return create_transaction(data, db)
    except Exception as e:
        logger.exception("Error creando transacción: %s", str(e))
        raise HTTPException(status_code=500, detail=f"Error al crear transacción: {str(e)}")


@router.post(
    "/confirm-transaction",
    response_model=ConfirmTransactionResponse,
    responses={400: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
    summary="Confirmar transacción Webpay",
    description="Valida la respuesta de Webpay y actualiza el estado de la transacción.",
)
async def confirm_transaction_endpoint(
    data: ConfirmTransactionRequest,
    db: Session = Depends(get_db),
) -> ConfirmTransactionResponse:
    try:
        return confirm_transaction(data, db)
    except Exception as e:
        logger.exception("Error confirmando transacción: %s", str(e))
        raise HTTPException(
            status_code=500, detail=f"Error al confirmar transacción: {str(e)}"
        )
