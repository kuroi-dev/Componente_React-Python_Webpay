from sqlalchemy import Column, Integer, String, Float, DateTime, Enum as SQLEnum
from sqlalchemy.sql import func
from database.db import Base
import enum

class TransactionStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    FAILED = "failed"
    CANCELLED = "cancelled"

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    buy_order = Column(String, unique=True, index=True, nullable=False)
    session_id = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    token = Column(String, unique=True, nullable=True)
    
    # Información de respuesta de Webpay
    vci = Column(String, nullable=True)
    card_number = Column(String, nullable=True)
    accounting_date = Column(String, nullable=True)
    transaction_date = Column(DateTime, nullable=True)
    authorization_code = Column(String, nullable=True)
    payment_type_code = Column(String, nullable=True)
    response_code = Column(Integer, nullable=True)
    installments_number = Column(Integer, nullable=True)
    
    # Status y metadatos
    status = Column(
        SQLEnum(TransactionStatus),
        default=TransactionStatus.PENDING,
        nullable=False
    )
    
    # Datos adicionales opcionales
    user_email = Column(String, nullable=True)
    user_id = Column(String, nullable=True)
    description = Column(String, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    def __repr__(self):
        return f"<Transaction(buy_order={self.buy_order}, amount={self.amount}, status={self.status})>"
