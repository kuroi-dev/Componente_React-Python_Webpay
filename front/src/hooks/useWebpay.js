import { useMutation, useQuery } from '@tanstack/react-query'
import { useDispatch } from 'react-redux'
import webpayApi from '../services/api/webpayApi'
import { setCurrentTransaction, addTransaction } from '../store/slices/transactionSlice'
import { showNotification } from '../store/slices/uiSlice'

/**
 * Hook personalizado para manejar transacciones de Webpay
 */
export const useWebpay = () => {
  const dispatch = useDispatch()

  // Mutación para crear transacción
  const createTransactionMutation = useMutation({
    mutationFn: webpayApi.createTransaction,
    onSuccess: (data, variables) => {
      dispatch(setCurrentTransaction({ ...variables, token: data.token }))
      dispatch(addTransaction({ ...variables, token: data.token, status: 'pending' }))
      dispatch(showNotification({
        message: 'Transacción creada exitosamente',
        type: 'success',
      }))
    },
    onError: (error) => {
      dispatch(showNotification({
        message: error.response?.data?.detail || 'Error al crear transacción',
        type: 'error',
      }))
    },
  })

  // Mutación para confirmar transacción
  const confirmTransactionMutation = useMutation({
    mutationFn: webpayApi.confirmTransaction,
    onSuccess: (data) => {
      dispatch(setCurrentTransaction(data))
      if (data.status === 'approved') {
        dispatch(showNotification({
          message: 'Pago aprobado exitosamente',
          type: 'success',
        }))
      } else {
        dispatch(showNotification({
          message: 'Pago rechazado',
          type: 'warning',
        }))
      }
    },
    onError: (error) => {
      dispatch(showNotification({
        message: error.response?.data?.detail || 'Error al confirmar transacción',
        type: 'error',
      }))
    },
  })

  return {
    createTransaction: createTransactionMutation.mutate,
    confirmTransaction: confirmTransactionMutation.mutate,
    isCreating: createTransactionMutation.isPending,
    isConfirming: confirmTransactionMutation.isPending,
    createError: createTransactionMutation.error,
    confirmError: confirmTransactionMutation.error,
  }
}

/**
 * Hook para obtener una transacción específica
 */
export const useTransaction = (buyOrder, options = {}) => {
  return useQuery({
    queryKey: ['transaction', buyOrder],
    queryFn: () => webpayApi.getTransaction(buyOrder),
    enabled: !!buyOrder,
    ...options,
  })
}

/**
 * Hook para obtener lista de transacciones
 */
export const useTransactions = (params = {}, options = {}) => {
  return useQuery({
    queryKey: ['transactions', params],
    queryFn: () => webpayApi.getTransactions(params),
    ...options,
  })
}
