import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTransactions } from '../hooks/useWebpay'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import Notification from '../components/ui/Notification'

const TransactionListPage = () => {
  const [filters, setFilters] = useState({
    status: '',
    skip: 0,
    limit: 20,
  })

  const { data: transactions, isLoading, error } = useTransactions(filters)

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
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  const getStatusBadge = (status) => {
    const badges = {
      approved: 'bg-green-100 text-green-800 border-green-300',
      rejected: 'bg-red-100 text-red-800 border-red-300',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      failed: 'bg-orange-100 text-orange-800 border-orange-300',
    }
    
    const texts = {
      approved: 'Aprobada',
      rejected: 'Rechazada',
      pending: 'Pendiente',
      failed: 'Fallida',
    }

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold border ${
          badges[status] || badges.pending
        }`}
      >
        {texts[status] || status}
      </span>
    )
  }

  const handleFilterChange = (e) => {
    setFilters((prev) => ({
      ...prev,
      status: e.target.value,
      skip: 0,
    }))
  }

  if (isLoading) {
    return (
      <div className="card">
        <LoadingSpinner size="lg" message="Cargando transacciones..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="card text-center">
        <h2 className="text-2xl font-bold text-red-600 mb-4">
          Error al cargar transacciones
        </h2>
        <p className="text-gray-600">{error.message}</p>
      </div>
    )
  }

  return (
    <div className="fade-in">
      <Notification />
      
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Historial de Transacciones
        </h1>
        <p className="text-gray-600">
          Consulta todas tus transacciones realizadas
        </p>
      </div>

      {/* Filtros */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1">
            <label htmlFor="status" className="label">
              Filtrar por Estado
            </label>
            <select
              id="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">Todos</option>
              <option value="approved">Aprobadas</option>
              <option value="rejected">Rechazadas</option>
              <option value="pending">Pendientes</option>
              <option value="failed">Fallidas</option>
            </select>
          </div>
          
          <button
            onClick={() => setFilters({ status: '', skip: 0, limit: 20 })}
            className="btn-secondary"
          >
            Limpiar Filtros
          </button>
        </div>
      </div>

      {/* Lista de transacciones */}
      <div className="card">
        {!transactions || transactions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">
              No hay transacciones para mostrar
            </p>
            <Link to="/payment" className="btn-primary inline-block">
              Crear Nueva Transacción
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Orden
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Monto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions.map((transaction) => (
                  <tr
                    key={transaction.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {transaction.buy_order}
                      </div>
                      {transaction.description && (
                        <div className="text-sm text-gray-500">
                          {transaction.description}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">
                        {formatAmount(transaction.amount)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(transaction.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(transaction.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Link
                        to={`/transaction/${transaction.buy_order}`}
                        className="text-primary-600 hover:text-primary-900 font-medium"
                      >
                        Ver Detalles →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default TransactionListPage
