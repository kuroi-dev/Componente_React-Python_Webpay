import { useParams, Link } from 'react-router-dom'
import { useTransaction } from '../hooks/useWebpay'
import TransactionResult from '../components/webpay/TransactionResult'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const TransactionDetailPage = () => {
  const { buyOrder } = useParams()
  const { data: transaction, isLoading, error } = useTransaction(buyOrder)

  if (isLoading) {
    return (
      <div className="card">
        <LoadingSpinner size="lg" message="Cargando detalles de transacción..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="card max-w-2xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-red-600 mb-4">
          ❌ Error al cargar transacción
        </h2>
        <p className="text-gray-600 mb-6">
          {error.response?.data?.detail || 'No se pudo cargar la transacción'}
        </p>
        <Link to="/transactions" className="btn-primary">
          Volver a Transacciones
        </Link>
      </div>
    )
  }

  return (
    <div className="fade-in">
      <div className="mb-6">
        <Link
          to="/transactions"
          className="inline-flex items-center text-primary-600 hover:text-primary-800 font-medium"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Volver a Transacciones
        </Link>
      </div>

      <TransactionResult transaction={transaction} />
    </div>
  )
}

export default TransactionDetailPage
