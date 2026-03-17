import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { WebpayState, ConfirmTransactionResponse } from "../types";

const initialState: WebpayState = {
  status: "idle",
  token: null,
  url: null,
  transactionResult: null,
  error: null,
};

const webpaySlice = createSlice({
  name: "webpay",
  initialState,
  reducers: {
    setCreating(state) {
      state.status = "creating";
      state.error = null;
    },
    setRedirecting(state, action: PayloadAction<{ token: string; url: string }>) {
      state.status = "redirecting";
      state.token = action.payload.token;
      state.url = action.payload.url;
    },
    setConfirming(state) {
      state.status = "confirming";
    },
    setSuccess(state, action: PayloadAction<ConfirmTransactionResponse>) {
      state.status = "success";
      state.transactionResult = action.payload;
      state.error = null;
    },
    setError(state, action: PayloadAction<string>) {
      state.status = "error";
      state.error = action.payload;
    },
    setCancelled(state) {
      state.status = "cancelled";
      state.error = null;
    },
    setTimeout(state) {
      state.status = "timeout";
      state.error = "La transacción ha expirado";
    },
    resetTransaction(state) {
      Object.assign(state, initialState);
    },
  },
});

export const {
  setCreating,
  setRedirecting,
  setConfirming,
  setSuccess,
  setError,
  setCancelled,
  setTimeout,
  resetTransaction,
} = webpaySlice.actions;

export default webpaySlice.reducer;
