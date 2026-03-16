import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  loading: false,
  notification: null,
  sidebarOpen: false,
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    showNotification: (state, action) => {
      state.notification = {
        message: action.payload.message,
        type: action.payload.type || 'info', // info, success, warning, error
        duration: action.payload.duration || 3000,
      }
    },
    hideNotification: (state) => {
      state.notification = null
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload
    },
  },
})

export const {
  setLoading,
  showNotification,
  hideNotification,
  toggleSidebar,
  setSidebarOpen,
} = uiSlice.actions

export default uiSlice.reducer
