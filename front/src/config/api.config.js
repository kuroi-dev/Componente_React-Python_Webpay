export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  basePath: import.meta.env.VITE_API_BASE_PATH || '/api/webpay',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
}

export const getFullApiUrl = () => {
  return `${API_CONFIG.baseURL}${API_CONFIG.basePath}`
}

export default API_CONFIG
