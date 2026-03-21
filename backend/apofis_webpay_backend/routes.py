"""Router de transacciones Webpay."""

import logging

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session

from .auth import verify_api_token
from .database import get_db
from .models import Transaction
from .pdf import generate_receipt_pdf
from .schemas import (
    CreateTransactionRequest,
    CreateTransactionResponse,
    ConfirmTransactionRequest,
    ConfirmTransactionResponse,
    ErrorResponse,
)
from .controllers import create_transaction, confirm_transaction

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Webpay"], dependencies=[Depends(verify_api_token)])


@router.post(
    "/create-transaction",
    response_model=CreateTransactionResponse,
    responses={400: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
    summary="Crear transacción Webpay",
    description=(
        "Inicia el pago. Valida los SKUs y precios contra la BD. "
        "Si el monto del frontend no coincide con los precios reales, rechaza la transacción."
    ),
)
async def create_transaction_endpoint(
    data: CreateTransactionRequest,
    db: Session = Depends(get_db),
) -> CreateTransactionResponse:
    try:
        return create_transaction(data, db)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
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


@router.get(
    "/receipt/{buy_order}",
    summary="Descargar comprobante de pago",
    description="Genera y descarga un PDF con el comprobante de pago de la transacción.",
    responses={
        200: {"content": {"application/pdf": {}}, "description": "PDF del comprobante"},
        404: {"model": ErrorResponse},
    },
)
async def download_receipt(
    buy_order: str,
    db: Session = Depends(get_db),
):
    transaction = (
        db.query(Transaction)
        .filter(Transaction.buy_order == buy_order)
        .first()
    )
    if not transaction:
        raise HTTPException(status_code=404, detail="Transacción no encontrada")

    if transaction.status != "AUTHORIZED":
        raise HTTPException(
            status_code=400,
            detail="Solo se pueden generar comprobantes para transacciones aprobadas",
        )

    pdf_bytes = generate_receipt_pdf(transaction)

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="comprobante_{buy_order}.pdf"',
        },
    )
