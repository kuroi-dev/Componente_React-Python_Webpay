import { configureStore } from "@reduxjs/toolkit";
import webpayReducer from "./webpaySlice";

export const createWebpayStore = () =>
  configureStore({
    reducer: {
      webpay: webpayReducer,
    },
  });

export type WebpayStore = ReturnType<typeof createWebpayStore>;
export type RootState = ReturnType<WebpayStore["getState"]>;
export type AppDispatch = WebpayStore["dispatch"];
