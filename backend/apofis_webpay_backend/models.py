"""Modelos SQLAlchemy para persistencia de transacciones."""

from sqlalchemy import Column, String, Integer, DateTime, Boolean, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from .database import Base


class Product(Base):
    """Producto registrado con su precio real.

    Esta tabla es la fuente de verdad para los precios.
    El backend valida que los precios enviados por el frontend
    coincidan con los precios reales de esta tabla.
    """

    __tablename__ = "products"

    id = Column(Integer, primary_key=True, autoincrement=True)
    sku = Column(String(64), unique=True, nullable=False, index=True)
    name = Column(String(256), nullable=False)
    price = Column(Integer, nullable=False)
    active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    updated_at = Column(
        DateTime, server_default=func.now(), onupdate=func.now(), nullable=False
    )

    def __repr__(self) -> str:
        return f"<Product(sku={self.sku}, name={self.name}, price={self.price})>"


class Transaction(Base):
    """Modelo de transacción Webpay."""

    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    buy_order = Column(String(64), nullable=False, index=True)
    session_id = Column(String(64), nullable=False, index=True)
    amount = Column(Integer, nullable=False)
    token = Column(String(256), unique=True, nullable=True, index=True)
    status = Column(String(32), nullable=False, default="CREATED")
    authorization_code = Column(String(32), nullable=True)
    card_number = Column(String(16), nullable=True)
    transaction_date = Column(DateTime, nullable=True)
    payment_type = Column(String(8), nullable=True)
    installments_number = Column(Integer, nullable=True, default=0)
    vci = Column(String(8), nullable=True)
    response_code = Column(Integer, nullable=True)
    return_url = Column(String(512), nullable=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    updated_at = Column(
        DateTime, server_default=func.now(), onupdate=func.now(), nullable=False
    )

    # Relación con los items comprados
    items = relationship("OrderItem", back_populates="transaction", lazy="joined")

    def __repr__(self) -> str:
        return f"<Transaction(buy_order={self.buy_order}, status={self.status})>"


class OrderItem(Base):
    """Item individual de una transacción (snapshot del precio al momento de la compra)."""

    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, autoincrement=True)
    transaction_id = Column(Integer, ForeignKey("transactions.id"), nullable=False, index=True)
    sku = Column(String(64), nullable=False)
    product_name = Column(String(256), nullable=False)
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Integer, nullable=False)  # Precio al momento de la compra
    subtotal = Column(Integer, nullable=False)

    transaction = relationship("Transaction", back_populates="items")

    def __repr__(self) -> str:
        return f"<OrderItem(sku={self.sku}, qty={self.quantity}, subtotal={self.subtotal})>"
