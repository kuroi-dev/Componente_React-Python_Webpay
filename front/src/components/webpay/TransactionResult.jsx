import { useMemo } from 'react'

const TransactionResult = ({ transaction }) => {
  const statusConfig = useMemo(() => {
    const configs = {
      approved: {
        icon: '✓',
        text: 'Aprobada',
        bgColor: 'bg-gradient-to-r from-green-500 to-green-600',
        textColor: 'text-green-800',
        borderColor: 'border-green-500',
      },
      rejected: {
        icon: '✗',
        text: 'Rechazada',
        bgColor: 'bg-gradient-to-r from-red-500 to-red-600',
        textColor: 'text-red-800',
        borderColor: 'border-red-500',
      },
      pending: {
        icon: '⏳',
        text: 'Pendiente',
        bgColor: 'bg-gradient-to-r from-yellow-500 to-yellow-600',
        textColor: 'text-yellow-800',
        borderColor: 'border-yellow-500',
      },
      failed: {
        icon: '⚠',
        text: 'Fallida',
        bgColor: 'bg-gradient-to-r from-orange-500 to-orange-600',
        textColor: 'text-orange-800',
        borderColor: 'border-orange-500',
      },
    }
    return configs[transaction?.status] || configs.pending
  }, [transaction?.status])

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
    }).format(amount)
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('es-CL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  const getPaymentType = (code) => {
    const types = {
      VD: 'Débito',
      VN: 'Crédito',
      VC: 'Crédito',
      SI: 'Sin interés',
      S2: '2 cuotas sin interés',
      NC: 'N Cuotas sin interés',
    }
    return types[code] || code
  }

  if (!transaction) {
    return (
      <div className="card text-center">
        <p className="text-gray-600">No hay información de transacción disponible</p>
      </div>
    )
  }

  return (
    <div className="card max-w-3xl mx-auto fade-in">
      {/* Estado */}
      <div
        className={`${statusConfig.bgColor} text-white text-center py-6 rounded-xl mb-6 shadow-md`}
      >
        <span className="text-5xl block mb-2">{statusConfig.icon}</span>
        <h2 className="text-3xl font-bold">Transacción {statusConfig.text}</h2>
      </div>

      {/* Detalles */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-800 border-b pb-2">
          Detalles de la Transacción
        </h3>

        <DetailRow label="Orden de Compra" value={transaction.buy_order} />
        
        <DetailRow
          label="Monto"
          value={formatAmount(transaction.amount)}
          highlight
        />

        {transaction.authorization_code && (
          <DetailRow
            label="Código de Autorización"
            value={transaction.authorization_code}
          />
        )}

        {transaction.card_number && (
          <DetailRow
            label="Tarjeta"
            value={`**** **** **** ${transaction.card_number}`}
          />
        )}

        {transaction.payment_type_code && (
          <DetailRow
            label="Tipo de Pago"
            value={getPaymentType(transaction.payment_type_code)}
          />
        )}

        {transaction.installments_number > 0 && (
          <DetailRow
            label="Cuotas"
            value={transaction.installments_number}
          />
        )}

        {transaction.transaction_date && (
          <DetailRow
            label="Fecha"
            value={formatDate(transaction.transaction_date)}
          />
        )}

        {transaction.response_code !== undefined && (
          <DetailRow
            label="Código de Respuesta"
            value={transaction.response_code}
          />
        )}

        {transaction.description && (
          <DetailRow label="Descripción" value={transaction.description} />
        )}
      </div>

      {/* Acciones */}
      <div className="mt-8 flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => window.print()}
          className="btn-secondary flex-1"
        >
          <span className="flex items-center justify-center">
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
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              />
            </svg>
            Imprimir Comprobante
          </span>
        </button>

        <button
          onClick={() => (window.location.href = '/')}
          className="btn-primary flex-1"
        >
          Realizar Nuevo Pago
        </button>
      </div>
    </div>
  )
}

const DetailRow = ({ label, value, highlight = false }) => (
  <div className="flex justify-between items-center py-3 border-b border-gray-200 last:border-0">
    <span className="font-semibold text-gray-700">{label}:</span>
    <span
      className={`${
        highlight ? 'text-2xl font-bold text-primary-600' : 'text-gray-900'
      } text-right`}
    >
      {value}
    </span>
  </div>
)

export default TransactionResult
