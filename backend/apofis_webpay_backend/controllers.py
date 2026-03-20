"""Controlador / Servicio de transacciones Webpay."""

import logging
from datetime import datetime

from sqlalchemy.orm import Session
from transbank.webpay.webpay_plus.transaction import Transaction as WebpayTransaction
from transbank.common.integration_type import IntegrationType
from transbank.common.options import WebpayOptions

from .config import get_settings
from .models import Transaction, Product
from .schemas import (
    CreateTransactionRequest,
    CreateTransactionResponse,
    ConfirmTransactionRequest,
    ConfirmTransactionResponse,
)

logger = logging.getLogger(__name__)


def _get_webpay_tx() -> WebpayTransaction:
    """Configura y retorna una instancia de transacción Webpay."""
    settings = get_settings()

    integration_type = (
        IntegrationType.LIVE
        if settings.ENVIRONMENT == "production"
        else IntegrationType.TEST
    )

    options = WebpayOptions(
        commerce_code=settings.COMMERCE_CODE,
        api_key=settings.API_KEY,
        integration_type=integration_type,
    )

    return WebpayTransaction(options)


def _validate_amount_against_products(
    items: list, amount_from_frontend: float, db: Session
) -> float:
    """
    Valida que el monto enviado por el frontend coincida con los
    precios reales de los productos en la BD.

    Retorna el monto real calculado si coincide.
    Lanza ValueError si no coincide o si algún SKU no existe.
    """
    real_total = 0.0
    errors = []

    for item in items:
        product = db.query(Product).filter(
            Product.sku == item.sku,
            Product.active == True,
        ).first()

        if not product:
            errors.append(f"SKU '{item.sku}' no encontrado o inactivo")
            continue

        real_total += product.price * item.quantity

    if errors:
        raise ValueError(
            "Productos no válidos: " + "; ".join(errors)
        )

    # Comparar con tolerancia de centavos (flotantes)
    if abs(real_total - amount_from_frontend) > 0.01:
        logger.critical(
            "ALERTA SEGURIDAD: Monto manipulado. "
            "amount_frontend=%.2f amount_real=%.2f",
            amount_from_frontend,
            real_total,
        )
        raise ValueError(
            f"El monto enviado (${amount_from_frontend:,.0f}) no coincide "
            f"con el precio real de los productos (${real_total:,.0f}). "
            "Transacción rechazada."
        )

    return real_total


def create_transaction(
    data: CreateTransactionRequest, db: Session
) -> CreateTransactionResponse:
    """
    Crea una transacción en Webpay.

    1. Valida los SKUs y precios contra la tabla de productos.
    2. Compara el monto del frontend con el total real.
    3. Si coinciden, crea la transacción en Transbank.
    4. Si no coinciden, rechaza con error.
    """
    # ── Validar precios reales ───────────────────────────────────────
    validated_amount = _validate_amount_against_products(
        items=data.items,
        amount_from_frontend=data.amount,
        db=db,
    )

    # Persistir transacción en BD
    db_transaction = Transaction(
        buy_order=data.buy_order,
        session_id=data.session_id,
        amount=validated_amount,
        return_url=data.return_url,
        status="CREATED",
    )
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)

    logger.info(
        "Creando transacción Webpay: buy_order=%s amount=%s (validado contra BD)",
        data.buy_order,
        validated_amount,
    )

    # Crear transacción en Transbank con el monto validado
    tx = _get_webpay_tx()
    response = tx.create(
        buy_order=data.buy_order,
        session_id=data.session_id,
        amount=validated_amount,
        return_url=data.return_url,
    )

    # Actualizar token en BD
    db_transaction.token = response["token"]
    db_transaction.status = "PENDING"
    db.commit()

    logger.info(
        "Transacción creada: buy_order=%s token=%s",
        data.buy_order,
        response["token"][:16] + "...",
    )

    return CreateTransactionResponse(
        token=response["token"],
        url=response["url"],
    )


def confirm_transaction(
    data: ConfirmTransactionRequest, db: Session
) -> ConfirmTransactionResponse:
    """
    Confirma una transacción en Webpay y actualiza en BD.

    1. Llama al SDK de Transbank para confirmar el token.
    2. Actualiza la transacción en BD con los datos de la respuesta.
    """
    logger.info("Confirmando transacción: token=%s", data.token[:16] + "...")

    # Buscar transacción ORIGINAL en BD (con el monto registrado al crear)
    db_transaction = (
        db.query(Transaction).filter(Transaction.token == data.token).first()
    )

    if not db_transaction:
        raise ValueError(
            f"Transacción no encontrada para token {data.token[:16]}..."
        )

    # Confirmar en Transbank
    tx = _get_webpay_tx()
    response = tx.commit(token=data.token)

    status = "AUTHORIZED" if response.get("response_code", -1) == 0 else "REJECTED"

    # ── VALIDACIÓN DE SEGURIDAD: comparar monto ──────────────────────
    # El monto que Transbank confirma debe coincidir con el que se
    # registró originalmente al crear la transacción.
    # Esto previene manipulación del monto desde el frontend.
    confirmed_amount = response.get("amount", 0)
    if status == "AUTHORIZED" and confirmed_amount != db_transaction.amount:
        logger.critical(
            "ALERTA SEGURIDAD: Monto manipulado detectado. "
            "buy_order=%s monto_original=%.2f monto_confirmado=%.2f",
            db_transaction.buy_order,
            db_transaction.amount,
            confirmed_amount,
        )
        db_transaction.status = "AMOUNT_MISMATCH"
        db.commit()
        raise ValueError(
            f"Monto no coincide: se esperaba ${db_transaction.amount} "
            f"pero Transbank confirmó ${confirmed_amount}. "
            "Transacción rechazada por seguridad."
        )
    # ─────────────────────────────────────────────────────────────────

    if db_transaction:
        db_transaction.status = status
        db_transaction.authorization_code = str(
            response.get("authorization_code", "")
        )
        db_transaction.card_number = response.get(
            "card_detail", {}
        ).get("card_number", "")
        db_transaction.transaction_date = (
            datetime.fromisoformat(response["transaction_date"])
            if response.get("transaction_date")
            else None
        )
        db_transaction.payment_type = response.get("payment_type_code", "")
        db_transaction.installments_number = response.get(
            "installments_number", 0
        )
        db_transaction.vci = response.get("vci", "")
        db_transaction.response_code = response.get("response_code")
        db.commit()

    logger.info(
        "Transacción confirmada: buy_order=%s status=%s",
        response.get("buy_order", "N/A"),
        status,
    )

    return ConfirmTransactionResponse(
        status=status,
        amount=response.get("amount", 0),
        authorization_code=str(response.get("authorization_code", "")),
        buy_order=response.get("buy_order", ""),
        session_id=response.get("session_id", ""),
        card_number=response.get("card_detail", {}).get("card_number", ""),
        transaction_date=response.get("transaction_date", ""),
        payment_type=response.get("payment_type_code", ""),
        installments_number=response.get("installments_number", 0),
        vci=response.get("vci", ""),
    )
