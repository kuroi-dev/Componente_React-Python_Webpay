from transbank.webpay.webpay_plus.transaction import Transaction as WebpayTransaction
from transbank.common.integration_type import IntegrationType
from config import settings
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

class WebpayService:
    def __init__(self):
        """Inicializa el servicio de Webpay con la configuración"""
        # Configurar el ambiente (integración o producción)
        if settings.WEBPAY_ENVIRONMENT == "production":
            WebpayTransaction.commerce_code = settings.WEBPAY_COMMERCE_CODE
            WebpayTransaction.api_key = settings.WEBPAY_API_KEY
            WebpayTransaction.integration_type = IntegrationType.LIVE
        else:
            # Usar credenciales de integración por defecto
            WebpayTransaction.integration_type = IntegrationType.TEST
    
    async def create_transaction(
        self,
        buy_order: str,
        session_id: str,
        amount: float,
        return_url: str = None
    ) -> Dict[str, Any]:
        """
        Crea una transacción en Webpay
        
        Args:
            buy_order: Orden de compra única
            session_id: ID de sesión
            amount: Monto de la transacción
            return_url: URL de retorno (opcional)
        
        Returns:
            Dict con token y url de Webpay
        """
        try:
            url_return = return_url or settings.WEBPAY_RETURN_URL
            
            # Crear la transacción en Webpay
            response = WebpayTransaction.create(
                buy_order=buy_order,
                session_id=session_id,
                amount=int(amount),  # Webpay requiere monto en entero
                return_url=url_return
            )
            
            logger.info(f"Transacción creada en Webpay: {buy_order}")
            
            return {
                "token": response.get('token'),
                "url": response.get('url')
            }
        
        except Exception as e:
            logger.error(f"Error al crear transacción en Webpay: {str(e)}")
            raise Exception(f"Error al comunicarse con Webpay: {str(e)}")
    
    async def commit_transaction(self, token: str) -> Dict[str, Any]:
        """
        Confirma una transacción en Webpay
        
        Args:
            token: Token de la transacción
        
        Returns:
            Dict con los detalles de la transacción confirmada
        """
        try:
            # Confirmar la transacción
            response = WebpayTransaction.commit(token=token)
            
            logger.info(f"Transacción confirmada: {response.get('buy_order')}")
            
            return {
                "vci": response.get('vci'),
                "amount": response.get('amount'),
                "status": response.get('status'),
                "buy_order": response.get('buy_order'),
                "session_id": response.get('session_id'),
                "card_number": response.get('card_detail', {}).get('card_number'),
                "accounting_date": response.get('accounting_date'),
                "transaction_date": response.get('transaction_date'),
                "authorization_code": response.get('authorization_code'),
                "payment_type_code": response.get('payment_type_code'),
                "response_code": response.get('response_code'),
                "installments_number": response.get('installments_number', 0)
            }
        
        except Exception as e:
            logger.error(f"Error al confirmar transacción en Webpay: {str(e)}")
            raise Exception(f"Error al confirmar transacción: {str(e)}")
    
    async def get_status(self, token: str) -> Dict[str, Any]:
        """
        Obtiene el estado de una transacción
        
        Args:
            token: Token de la transacción
        
        Returns:
            Dict con el estado de la transacción
        """
        try:
            response = WebpayTransaction.status(token=token)
            
            return {
                "buy_order": response.get('buy_order'),
                "session_id": response.get('session_id'),
                "amount": response.get('amount'),
                "status": response.get('status'),
                "response_code": response.get('response_code')
            }
        
        except Exception as e:
            logger.error(f"Error al obtener estado de transacción: {str(e)}")
            raise Exception(f"Error al obtener estado: {str(e)}")
    
    async def refund_transaction(self, token: str, amount: float) -> Dict[str, Any]:
        """
        Reembolsa una transacción (total o parcial)
        
        Args:
            token: Token de la transacción
            amount: Monto a reembolsar
        
        Returns:
            Dict con los detalles del reembolso
        """
        try:
            response = WebpayTransaction.refund(
                token=token,
                amount=int(amount)
            )
            
            logger.info(f"Reembolso procesado para token: {token}")
            
            return {
                "type": response.get('type'),
                "authorization_code": response.get('authorization_code'),
                "authorization_date": response.get('authorization_date'),
                "nullified_amount": response.get('nullified_amount'),
                "balance": response.get('balance'),
                "response_code": response.get('response_code')
            }
        
        except Exception as e:
            logger.error(f"Error al procesar reembolso: {str(e)}")
            raise Exception(f"Error al procesar reembolso: {str(e)}")

# Instancia singleton del servicio
webpay_service = WebpayService()
