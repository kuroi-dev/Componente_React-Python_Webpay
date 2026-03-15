from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from database.db import get_db
from database.models import Transaction, TransactionStatus
from schemas.transaction import (
    TransactionCreate,
    TransactionResponse,
    TransactionConfirm,
    TransactionDetail,
    WebpayCallback
)
from services.webpay_service import webpay_service
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

webpay_router = APIRouter()

@webpay_router.post("/create", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
async def create_transaction(
    transaction_data: TransactionCreate,
    db: Session = Depends(get_db)
):
    """
    Crea una nueva transacción de pago con Webpay
    
    - **buy_order**: Orden de compra única (máx. 26 caracteres)
    - **session_id**: ID de sesión (máx. 61 caracteres)
    - **amount**: Monto de la transacción (debe ser mayor que 0)
    - **return_url**: URL de retorno personalizada (opcional)
    """
    try:
        # Verificar si ya existe una transacción con el mismo buy_order
        existing_transaction = db.query(Transaction).filter(
            Transaction.buy_order == transaction_data.buy_order
        ).first()
        
        if existing_transaction:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ya existe una transacción con esta orden de compra"
            )
        
        # Crear transacción en Webpay
        webpay_response = await webpay_service.create_transaction(
            buy_order=transaction_data.buy_order,
            session_id=transaction_data.session_id,
            amount=transaction_data.amount,
            return_url=transaction_data.return_url
        )
        
        # Guardar en base de datos
        db_transaction = Transaction(
            buy_order=transaction_data.buy_order,
            session_id=transaction_data.session_id,
            amount=transaction_data.amount,
            token=webpay_response['token'],
            status=TransactionStatus.PENDING,
            user_email=transaction_data.user_email,
            user_id=transaction_data.user_id,
            description=transaction_data.description
        )
        
        db.add(db_transaction)
        db.commit()
        db.refresh(db_transaction)
        
        logger.info(f"Transacción creada: {transaction_data.buy_order}")
        
        return TransactionResponse(
            token=webpay_response['token'],
            url=webpay_response['url']
        )
    
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error al crear transacción: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al crear transacción: {str(e)}"
        )

@webpay_router.post("/confirm", response_model=TransactionDetail)
async def confirm_transaction(
    confirmation: TransactionConfirm,
    db: Session = Depends(get_db)
):
    """
    Confirma una transacción después de que el usuario completa el pago en Webpay
    
    - **token**: Token de la transacción a confirmar
    """
    try:
        # Buscar la transacción en la base de datos
        db_transaction = db.query(Transaction).filter(
            Transaction.token == confirmation.token
        ).first()
        
        if not db_transaction:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transacción no encontrada"
            )
        
        # Confirmar con Webpay
        webpay_response = await webpay_service.commit_transaction(confirmation.token)
        
        # Actualizar la transacción en la base de datos
        db_transaction.vci = webpay_response.get('vci')
        db_transaction.card_number = webpay_response.get('card_number')
        db_transaction.accounting_date = webpay_response.get('accounting_date')
        db_transaction.authorization_code = webpay_response.get('authorization_code')
        db_transaction.payment_type_code = webpay_response.get('payment_type_code')
        db_transaction.response_code = webpay_response.get('response_code')
        db_transaction.installments_number = webpay_response.get('installments_number')
        
        # Determinar el estado según el código de respuesta
        if webpay_response.get('response_code') == 0:
            db_transaction.status = TransactionStatus.APPROVED
        else:
            db_transaction.status = TransactionStatus.REJECTED
        
        # Parsear fecha de transacción
        if webpay_response.get('transaction_date'):
            try:
                db_transaction.transaction_date = datetime.fromisoformat(
                    webpay_response['transaction_date'].replace('Z', '+00:00')
                )
            except:
                pass
        
        db.commit()
        db.refresh(db_transaction)
        
        logger.info(f"Transacción confirmada: {db_transaction.buy_order} - Estado: {db_transaction.status}")
        
        return db_transaction
    
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error al confirmar transacción: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al confirmar transacción: {str(e)}"
        )

@webpay_router.get("/callback")
async def webpay_callback(
    token_ws: str = Query(..., description="Token de Webpay"),
    db: Session = Depends(get_db)
):
    """
    Endpoint de callback para Webpay (GET request)
    Este endpoint es llamado por Webpay después de que el usuario completa el pago
    """
    try:
        # Buscar la transacción
        db_transaction = db.query(Transaction).filter(
            Transaction.token == token_ws
        ).first()
        
        if not db_transaction:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transacción no encontrada"
            )
        
        # Confirmar con Webpay
        webpay_response = await webpay_service.commit_transaction(token_ws)
        
        # Actualizar la transacción
        db_transaction.vci = webpay_response.get('vci')
        db_transaction.card_number = webpay_response.get('card_number')
        db_transaction.accounting_date = webpay_response.get('accounting_date')
        db_transaction.authorization_code = webpay_response.get('authorization_code')
        db_transaction.payment_type_code = webpay_response.get('payment_type_code')
        db_transaction.response_code = webpay_response.get('response_code')
        db_transaction.installments_number = webpay_response.get('installments_number')
        
        if webpay_response.get('response_code') == 0:
            db_transaction.status = TransactionStatus.APPROVED
        else:
            db_transaction.status = TransactionStatus.REJECTED
        
        if webpay_response.get('transaction_date'):
            try:
                db_transaction.transaction_date = datetime.fromisoformat(
                    webpay_response['transaction_date'].replace('Z', '+00:00')
                )
            except:
                pass
        
        db.commit()
        db.refresh(db_transaction)
        
        return {
            "status": "success",
            "transaction": {
                "buy_order": db_transaction.buy_order,
                "status": db_transaction.status,
                "amount": db_transaction.amount,
                "authorization_code": db_transaction.authorization_code
            }
        }
    
    except Exception as e:
        logger.error(f"Error en callback de Webpay: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error en callback: {str(e)}"
        )

@webpay_router.get("/transaction/{buy_order}", response_model=TransactionDetail)
async def get_transaction(
    buy_order: str,
    db: Session = Depends(get_db)
):
    """
    Obtiene los detalles de una transacción por su orden de compra
    """
    db_transaction = db.query(Transaction).filter(
        Transaction.buy_order == buy_order
    ).first()
    
    if not db_transaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transacción no encontrada"
        )
    
    return db_transaction

@webpay_router.get("/transactions", response_model=List[TransactionDetail])
async def get_transactions(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    status: TransactionStatus = Query(None),
    db: Session = Depends(get_db)
):
    """
    Obtiene una lista de transacciones con paginación y filtros opcionales
    """
    query = db.query(Transaction)
    
    if status:
        query = query.filter(Transaction.status == status)
    
    transactions = query.order_by(Transaction.created_at.desc()).offset(skip).limit(limit).all()
    
    return transactions
