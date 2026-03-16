import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useWebpay } from '../hooks/useWebpay'
import { useSelector } from 'react-redux'
import TransactionResult from '../components/webpay/TransactionResult'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import Notification from '../components/ui/Notification'

const ReturnPage = () => {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token_ws')
  const { confirmTransaction, isConfirming } = useWebpay()
  const currentTransaction = useSelector((state) => state.transaction.currentTransaction)

  useEffect(() => {
    if (token && !currentTransaction) {
      confirmTransaction(token)
      
      // Limpiar localStorage
      localStorage.removeItem('webpay_transaction')
    }
  }, [token, confirmTransaction, currentTransaction])

  if (!token) {
    return (
      <div className="card max-w-2xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-red-600 mb-4">
          ⚠️ Token no encontrado
        </h2>
        <p className="text-gray-600 mb-6">
          No se pudo obtener el token de la transacción
        </p>
        <button
          onClick={() => (window.location.href = '/')}
          className="btn-primary"
        >
          Volver al inicio
        </button>
      </div>
    )
  }

  if (isConfirming) {
    return (
      <div className="card max-w-2xl mx-auto">
        <LoadingSpinner size="lg" message="Confirmando pago..." />
      </div>
    )
  }

  return (
    <div className="fade-in">
      <Notification />
      <TransactionResult transaction={currentTransaction} />
    </div>
  )
}

export default ReturnPage
