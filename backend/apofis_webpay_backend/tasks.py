"""Tareas de limpieza para transacciones expiradas."""

import logging
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from .models import Transaction

logger = logging.getLogger(__name__)

# Tiempo máximo en minutos que una transacción puede estar en CREATED/PENDING
EXPIRATION_MINUTES = 10


def expire_stale_transactions(db: Session) -> int:
    """
    Marca como EXPIRED las transacciones en estado CREATED o PENDING
    que tienen más de EXPIRATION_MINUTES minutos de antigüedad.

    Retorna la cantidad de transacciones expiradas.
    """
    cutoff = datetime.utcnow() - timedelta(minutes=EXPIRATION_MINUTES)

    stale = (
        db.query(Transaction)
        .filter(
            Transaction.status.in_(["CREATED", "PENDING"]),
            Transaction.created_at < cutoff,
        )
        .all()
    )

    count = 0
    for tx in stale:
        logger.info(
            "Expirando transacción: buy_order=%s status=%s created_at=%s",
            tx.buy_order,
            tx.status,
            tx.created_at,
        )
        tx.status = "EXPIRED"
        count += 1

    if count > 0:
        db.commit()
        logger.info("Total transacciones expiradas: %d", count)

    return count
