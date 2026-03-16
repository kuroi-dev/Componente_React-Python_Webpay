import { useState } from 'react'
import { useWebpay } from '../../hooks/useWebpay'

const PaymentForm = () => {
  const { createTransaction, isCreating } = useWebpay()
  
  const [formData, setFormData] = useState({
    amount: '',
    buy_order: '',
    session_id: '',
    user_email: '',
    description: '',
  })

  const [errors, setErrors] = useState({})

  const generateUniqueId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'El monto debe ser mayor que 0'
    }

    if (!formData.buy_order || formData.buy_order.trim() === '') {
      newErrors.buy_order = 'La orden de compra es requerida'
    }

    if (formData.buy_order && formData.buy_order.length > 26) {
      newErrors.buy_order = 'La orden de compra no puede exceder 26 caracteres'
    }

    if (formData.user_email && !formData.user_email.includes('@')) {
      newErrors.user_email = 'Email inválido'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }))
    }
  }

  const handleAutoFill = () => {
    setFormData({
      amount: '10000',
      buy_order: `ORDER-${generateUniqueId()}`,
      session_id: generateUniqueId(),
      user_email: 'test@example.com',
      description: 'Pago de prueba',
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    const sessionId = formData.session_id || generateUniqueId()

    const transactionData = {
      amount: parseFloat(formData.amount),
      buy_order: formData.buy_order,
      session_id: sessionId,
      user_email: formData.user_email || null,
      description: formData.description || null,
    }

    createTransaction(transactionData, {
      onSuccess: (response) => {
        // Guardar información en localStorage
        localStorage.setItem(
          'webpay_transaction',
          JSON.stringify({
            buyOrder: formData.buy_order,
            amount: formData.amount,
            timestamp: new Date().toISOString(),
          })
        )

        // Redirigir a Webpay
        if (response.url && response.token) {
          window.location.href = `${response.url}?token_ws=${response.token}`
        }
      },
    })
  }

  return (
    <div className="card max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Iniciar Pago con Webpay
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Monto */}
        <div>
          <label htmlFor="amount" className="label">
            Monto *
          </label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="10000"
            min="1"
            step="0.01"
            className={`input-field ${errors.amount ? 'input-error' : ''}`}
          />
          {errors.amount && (
            <p className="error-message">{errors.amount}</p>
          )}
        </div>

        {/* Orden de Compra */}
        <div>
          <label htmlFor="buy_order" className="label">
            Orden de Compra *
          </label>
          <input
            type="text"
            id="buy_order"
            name="buy_order"
            value={formData.buy_order}
            onChange={handleChange}
            placeholder="ORDER-123456"
            maxLength="26"
            className={`input-field ${errors.buy_order ? 'input-error' : ''}`}
          />
          {errors.buy_order && (
            <p className="error-message">{errors.buy_order}</p>
          )}
        </div>

        {/* Session ID */}
        <div>
          <label htmlFor="session_id" className="label">
            ID de Sesión (opcional)
          </label>
          <input
            type="text"
            id="session_id"
            name="session_id"
            value={formData.session_id}
            onChange={handleChange}
            placeholder="Se generará automáticamente si está vacío"
            maxLength="61"
            className="input-field"
          />
          <p className="text-sm text-gray-500 mt-1">
            Se generará automáticamente si no se proporciona
          </p>
        </div>

        {/* Email */}
        <div>
          <label htmlFor="user_email" className="label">
            Email del Usuario (opcional)
          </label>
          <input
            type="email"
            id="user_email"
            name="user_email"
            value={formData.user_email}
            onChange={handleChange}
            placeholder="usuario@ejemplo.com"
            className={`input-field ${errors.user_email ? 'input-error' : ''}`}
          />
          {errors.user_email && (
            <p className="error-message">{errors.user_email}</p>
          )}
        </div>

        {/* Descripción */}
        <div>
          <label htmlFor="description" className="label">
            Descripción (opcional)
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Descripción del pago"
            maxLength="255"
            rows="3"
            className="input-field resize-none"
          />
        </div>

        {/* Botones */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            type="button"
            onClick={handleAutoFill}
            disabled={isCreating}
            className="btn-secondary flex-1"
          >
            Rellenar Datos de Prueba
          </button>

          <button
            type="submit"
            disabled={isCreating}
            className="btn-primary flex-1"
          >
            {isCreating ? (
              <span className="flex items-center justify-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Procesando...
              </span>
            ) : (
              'Pagar con Webpay'
            )}
          </button>
        </div>
      </form>

      {/* Información */}
      <div className="mt-8 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
        <h3 className="font-semibold text-blue-900 mb-2">ℹ️ Información</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Los campos marcados con * son obligatorios</li>
          <li>• El monto debe ser mayor que 0</li>
          <li>• La orden de compra debe ser única</li>
          <li>• En ambiente de prueba, usa las tarjetas de Transbank para testing</li>
        </ul>
      </div>
    </div>
  )
}

export default PaymentForm
