from pydantic import BaseModel, Field, validator
from typing import Optional
from datetime import datetime
from database.models import TransactionStatus

class TransactionBase(BaseModel):
    amount: float = Field(..., gt=0, description="Monto de la transacción")
    buy_order: str = Field(..., min_length=1, max_length=26, description="Orden de compra")
    session_id: str = Field(..., min_length=1, max_length=61, description="ID de sesión")
    
    @validator('amount')
    def validate_amount(cls, v):
        if v <= 0:
            raise ValueError('El monto debe ser mayor que 0')
        if v > 999999999:
            raise ValueError('El monto excede el límite permitido')
        return round(v, 2)
    
    @validator('buy_order')
    def validate_buy_order(cls, v):
        if not v.strip():
            raise ValueError('La orden de compra no puede estar vacía')
        return v.strip()

class TransactionCreate(TransactionBase):
    user_email: Optional[str] = Field(None, description="Email del usuario")
    user_id: Optional[str] = Field(None, description="ID del usuario")
    description: Optional[str] = Field(None, max_length=255, description="Descripción de la transacción")
    return_url: Optional[str] = Field(None, description="URL de retorno personalizada")
    
    @validator('user_email')
    def validate_email(cls, v):
        if v and '@' not in v:
            raise ValueError('Email inválido')
        return v

class TransactionResponse(BaseModel):
    token: str = Field(..., description="Token de la transacción")
    url: str = Field(..., description="URL para redireccionar al usuario")
    
    class Config:
        from_attributes = True

class TransactionConfirm(BaseModel):
    token: str = Field(..., description="Token de la transacción a confirmar")
    
    class Config:
        from_attributes = True

class TransactionDetail(BaseModel):
    id: int
    buy_order: str
    session_id: str
    amount: float
    status: TransactionStatus
    token: Optional[str]
    
    # Datos de respuesta de Webpay
    vci: Optional[str]
    card_number: Optional[str]
    accounting_date: Optional[str]
    transaction_date: Optional[datetime]
    authorization_code: Optional[str]
    payment_type_code: Optional[str]
    response_code: Optional[int]
    installments_number: Optional[int]
    
    # Metadatos
    user_email: Optional[str]
    user_id: Optional[str]
    description: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True

class TransactionStatusUpdate(BaseModel):
    status: TransactionStatus
    
    class Config:
        from_attributes = True

class WebpayCallback(BaseModel):
    """Schema para validar la respuesta de callback de Webpay"""
    token_ws: str = Field(..., alias="token_ws", description="Token de Webpay")
    
    class Config:
        populate_by_name = True
        from_attributes = True
