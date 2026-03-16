import axios from 'axios'
import { API_CONFIG } from '../../config/api.config'

// Crear instancia de axios
const axiosInstance = axios.create({
  baseURL: `${API_CONFIG.baseURL}${API_CONFIG.basePath}`,
  timeout: API_CONFIG.timeout,
  headers: API_CONFIG.headers,
})

// Interceptor de request
axiosInstance.interceptors.request.use(
  (config) => {
    // Aquí puedes agregar tokens de autenticación si es necesario
    // const token = localStorage.getItem('token')
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`
    // }
    
    console.log('Request:', config.method.toUpperCase(), config.url)
    return config
  },
  (error) => {
    console.error('Request Error:', error)
    return Promise.reject(error)
  }
)

// Interceptor de response
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('Response:', response.status, response.config.url)
    return response
  },
  (error) => {
    console.error('Response Error:', error.response?.status, error.response?.data)
    
    // Manejo de errores específicos
    if (error.response) {
      switch (error.response.status) {
        case 400:
          console.error('Bad Request:', error.response.data)
          break
        case 401:
          console.error('Unauthorized')
          // Redirigir a login si es necesario
          break
        case 404:
          console.error('Not Found:', error.response.data)
          break
        case 500:
          console.error('Server Error:', error.response.data)
          break
        default:
          console.error('Error:', error.response.data)
      }
    } else if (error.request) {
      console.error('No response received:', error.request)
    } else {
      console.error('Error setting up request:', error.message)
    }
    
    return Promise.reject(error)
  }
)

export default axiosInstance
