import { configureStore } from '@reduxjs/toolkit'
import transactionReducer from './slices/transactionSlice'
import uiReducer from './slices/uiSlice'

export const store = configureStore({
  reducer: {
    transaction: transactionReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignorar acciones específicas si es necesario
        ignoredActions: ['transaction/setCurrentTransaction'],
      },
    }),
})

export default store
