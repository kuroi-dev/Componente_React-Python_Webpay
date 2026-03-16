import axiosInstance from './axiosInstance'

/**
 * Servicio de API para Webpay
 */
const webpayApi = {
  /**
   * Crea una nueva transacción
   * @param {Object} transactionData - Datos de la transacción
   * @returns {Promise<Object>} Token y URL de Webpay
   */
  createTransaction: async (transactionData) => {
    const response = await axiosInstance.post('/create', transactionData)
    return response.data
  },

  /**
   * Confirma una transacción
   * @param {string} token - Token de la transacción
   * @returns {Promise<Object>} Detalles de la transacción confirmada
   */
  confirmTransaction: async (token) => {
    const response = await axiosInstance.post('/confirm', { token })
    return response.data
  },

  /**
   * Obtiene una transacción por orden de compra
   * @param {string} buyOrder - Orden de compra
   * @returns {Promise<Object>} Detalles de la transacción
   */
  getTransaction: async (buyOrder) => {
    const response = await axiosInstance.get(`/transaction/${buyOrder}`)
    return response.data
  },

  /**
   * Obtiene lista de transacciones
   * @param {Object} params - Parámetros de consulta (skip, limit, status)
   * @returns {Promise<Array>} Lista de transacciones
   */
  getTransactions: async (params = {}) => {
    const response = await axiosInstance.get('/transactions', { params })
    return response.data
  },

  /**
   * Callback de Webpay (para uso interno)
   * @param {string} token - Token de Webpay
   * @returns {Promise<Object>} Resultado del callback
   */
  webpayCallback: async (token) => {
    const response = await axiosInstance.get('/callback', {
      params: { token_ws: token }
    })
    return response.data
  },
}

export default webpayApi
