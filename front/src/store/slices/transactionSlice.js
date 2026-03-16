import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  currentTransaction: null,
  transactions: [],
  selectedTransaction: null,
  filters: {
    status: null,
    dateFrom: null,
    dateTo: null,
  },
}

const transactionSlice = createSlice({
  name: 'transaction',
  initialState,
  reducers: {
    setCurrentTransaction: (state, action) => {
      state.currentTransaction = action.payload
    },
    clearCurrentTransaction: (state) => {
      state.currentTransaction = null
    },
    setTransactions: (state, action) => {
      state.transactions = action.payload
    },
    addTransaction: (state, action) => {
      state.transactions.unshift(action.payload)
    },
    updateTransaction: (state, action) => {
      const index = state.transactions.findIndex(
        (t) => t.buy_order === action.payload.buy_order
      )
      if (index !== -1) {
        state.transactions[index] = action.payload
      }
    },
    setSelectedTransaction: (state, action) => {
      state.selectedTransaction = action.payload
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearFilters: (state) => {
      state.filters = initialState.filters
    },
  },
})

export const {
  setCurrentTransaction,
  clearCurrentTransaction,
  setTransactions,
  addTransaction,
  updateTransaction,
  setSelectedTransaction,
  setFilters,
  clearFilters,
} = transactionSlice.actions

export default transactionSlice.reducer
