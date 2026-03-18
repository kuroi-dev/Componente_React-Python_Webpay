import React, { useCallback, useEffect, useMemo, CSSProperties } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { WebpayComponentProps, WebpayTheme } from "../types";
import { createWebpayStore, type RootState, type AppDispatch } from "../store";
import {
  setCreating,
  setRedirecting,
  setSuccess,
  setError,
  setCancelled,
  resetTransaction,
} from "../store/webpaySlice";
import { useCreateTransaction, useConfirmTransaction } from "../hooks/useWebpay";
import { Spinner } from "./Spinner";
import { TransactionDetails } from "./TransactionDetails";
import { envConfig } from "../config/env";
import "../styles/index.css";

/**
 * Aplica el tema como CSS custom properties
 */
function themeToVars(theme?: WebpayTheme): CSSProperties {
  if (!theme) return {};
  const vars: Record<string, string> = {};
  if (theme.primaryColor) vars["--wpay-primary"] = theme.primaryColor;
  if (theme.secondaryColor) vars["--wpay-secondary"] = theme.secondaryColor;
  if (theme.successColor) vars["--wpay-success"] = theme.successColor;
  if (theme.errorColor) vars["--wpay-error"] = theme.errorColor;
  if (theme.backgroundColor) vars["--wpay-bg"] = theme.backgroundColor;
  if (theme.textColor) vars["--wpay-text"] = theme.textColor;
  if (theme.fontFamily) vars["fontFamily"] = theme.fontFamily;
  return vars as CSSProperties;
}

/* ------------------------------------------------------------------ */
/*  Componente interno (consume Redux + React Query)                   */
/* ------------------------------------------------------------------ */
const WebpayInner: React.FC<WebpayComponentProps> = ({
  payload,
  onSuccess,
  onError,
  onCancel,
  showDetails = true,
  className = "",
}) => {
  // Datos de transacción desde el payload JSON
  const { buyOrder, sessionId, amount, items, customerName } = payload;

  console.log(envConfig);

  // Configuración UI desde variables de entorno
  const apiUrl = envConfig.apiUrl;
  const logoUrl = envConfig.logoUrl;
  const returnUrl = envConfig.returnUrl;
  const buttonText = envConfig.buttonText;
  const title = envConfig.title;
  const theme = envConfig.theme;

  const dispatch = useDispatch<AppDispatch>();
  const { status, transactionResult, error } = useSelector(
    (state: RootState) => state.webpay
  );

  const createTx = useCreateTransaction(apiUrl);
  const confirmTx = useConfirmTransaction(apiUrl);

  /* ---- Leer token_ws de la URL al volver de Webpay ---- */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenWs = params.get("token_ws");
    const tbkToken = params.get("TBK_TOKEN");

    if (tbkToken && !tokenWs) {
      dispatch(setCancelled());
      onCancel?.();
      return;
    }

    if (tokenWs) {
      confirmTx.mutate(
        { token: tokenWs },
        {
          onSuccess: (data) => {
            dispatch(setSuccess(data));
            onSuccess?.(data);
          },
          onError: (err) => {
            dispatch(setError(err.message));
            onError?.(err);
          },
        }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- Iniciar pago ---- */
  const handlePay = useCallback(() => {
    dispatch(setCreating());
    createTx.mutate(
      {
        buy_order: buyOrder,
        session_id: sessionId,
        amount,
        items: items.map((item) => ({ sku: item.sku, quantity: item.quantity })),
        return_url: returnUrl,
      },
      {
        onSuccess: (data) => {
          dispatch(setRedirecting({ token: data.token, url: data.url }));
          // Redirigir al usuario a Webpay
          window.location.href = `${data.url}?token_ws=${data.token}`;
        },
        onError: (err) => {
          console.error("[Webpay] Error en la transacción:", err.message);
          dispatch(setError(err.message));
          onError?.(err);
        },
      }
    );
  }, [dispatch, createTx, buyOrder, sessionId, amount, items, returnUrl, onError]);

  /* ---- Reintentar ---- */
  const handleRetry = useCallback(() => {
    dispatch(resetTransaction());
  }, [dispatch]);

  /* ---- Render ---- */
  const isLoading = status === "creating" || status === "redirecting" || status === "confirming";

  return (
    <div
      className={`wpay-mx-auto wpay-w-full wpay-max-w-md wpay-rounded-xl wpay-border wpay-border-gray-200 wpay-bg-[var(--wpay-bg)] wpay-p-6 wpay-shadow-lg wpay-text-[var(--wpay-text)] ${className}`}
      style={themeToVars(theme)}
    >
      {/* Header */}
      <div className="wpay-mb-5 wpay-flex wpay-flex-col wpay-items-center wpay-justify-center wpay-gap-2">
        {logoUrl && (
          <img
            src={logoUrl}
            alt="Logo"
            style={{ height: `${envConfig.logoSize}px` }}
            className="wpay-w-auto wpay-object-contain"
          />
        )}
        <h3 className="wpay-text-lg wpay-font-bold">{title}</h3>
      </div>

      {/* Cliente */}
      {customerName && (
        <p className="wpay-mb-2 wpay-text-center wpay-text-sm wpay-text-gray-500">
          Cliente: <span className="wpay-font-medium wpay-text-gray-700">{customerName}</span>
        </p>
      )}

      {/* Detalle de productos */}
      <div className="wpay-mb-4 wpay-rounded-lg wpay-border wpay-border-gray-100 wpay-bg-gray-50 wpay-p-3 wpay-text-sm">
        <div className="wpay-max-h-[140px] wpay-overflow-y-auto">
          {items.map((item, i) => (
            <div key={i} className="wpay-flex wpay-items-center wpay-justify-between wpay-py-1">
              <span className="wpay-text-gray-600">
                {item.name} {item.quantity > 1 && <span className="wpay-text-gray-400">x{item.quantity}</span>}
              </span>
              <span className="wpay-font-medium wpay-text-gray-800">
                ${(item.unitPrice * item.quantity).toLocaleString("es-CL")}
              </span>
            </div>
          ))}
        </div>
        <div className="wpay-mt-1 wpay-border-t wpay-border-gray-200 wpay-pt-1 wpay-flex wpay-justify-between wpay-font-semibold">
          <span>Total</span>
          <span className="wpay-text-[var(--wpay-primary)]">${amount.toLocaleString("es-CL")}</span>
        </div>
      </div>

      {/* Estado: idle → botón pagar + volver */}
      {status === "idle" && (
        <div className="wpay-flex wpay-flex-col wpay-gap-3">
          <button
            onClick={handlePay}
            className="wpay-w-full wpay-rounded-lg wpay-bg-[var(--wpay-primary)] wpay-px-6 wpay-py-3 wpay-text-base wpay-font-semibold wpay-text-white wpay-transition-all hover:wpay-opacity-90 focus:wpay-outline-none focus:wpay-ring-2 focus:wpay-ring-[var(--wpay-primary)] focus:wpay-ring-offset-2 active:wpay-scale-[0.98]"
          >
            {buttonText}
          </button>
          {onCancel && (
            <button
              onClick={onCancel}
              className="wpay-w-full wpay-rounded-lg wpay-border wpay-border-gray-300 wpay-px-6 wpay-py-2.5 wpay-text-sm wpay-font-medium wpay-text-gray-600 wpay-transition-colors hover:wpay-bg-gray-50"
            >
              Volver
            </button>
          )}
        </div>
      )}

      {/* Estado: cargando */}
      {isLoading && (
        <div className="wpay-flex wpay-flex-col wpay-items-center wpay-gap-3 wpay-py-4">
          <Spinner size="lg" />
          <p className="wpay-text-sm wpay-text-gray-500">
            {status === "creating" && "Creando transacción..."}
            {status === "redirecting" && "Redirigiendo a Webpay..."}
            {status === "confirming" && "Confirmando pago..."}
          </p>
        </div>
      )}

      {/* Estado: éxito */}
      {status === "success" && transactionResult && (
        <div className="wpay-text-center">
          <div className="wpay-mx-auto wpay-mb-3 wpay-flex wpay-h-12 wpay-w-12 wpay-items-center wpay-justify-center wpay-rounded-full wpay-bg-green-100">
            <svg
              className="wpay-h-6 wpay-w-6 wpay-text-[var(--wpay-success)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="wpay-text-lg wpay-font-semibold wpay-text-[var(--wpay-success)]">
            Pago exitoso
          </p>
          {showDetails && <TransactionDetails result={transactionResult} />}
        </div>
      )}

      {/* Estado: error */}
      {status === "error" && (
        <div className="wpay-text-center">
          <div className="wpay-mx-auto wpay-mb-3 wpay-flex wpay-h-12 wpay-w-12 wpay-items-center wpay-justify-center wpay-rounded-full wpay-bg-red-100">
            <svg
              className="wpay-h-6 wpay-w-6 wpay-text-[var(--wpay-error)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <p className="wpay-text-lg wpay-font-semibold wpay-text-[var(--wpay-error)]">
            Error en el pago
          </p>
          <p className="wpay-mt-1 wpay-text-sm wpay-text-gray-500">
            Existe un problema con uno o más artículos de tu lista.
          </p>
          <button
            onClick={handleRetry}
            className="wpay-mt-4 wpay-rounded-lg wpay-border wpay-border-gray-300 wpay-px-6 wpay-py-2 wpay-text-sm wpay-font-medium wpay-transition-colors hover:wpay-bg-gray-50"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Estado: cancelado */}
      {status === "cancelled" && (
        <div className="wpay-text-center">
          <p className="wpay-text-lg wpay-font-semibold wpay-text-gray-600">
            Pago cancelado
          </p>
          <p className="wpay-mt-1 wpay-text-sm wpay-text-gray-500">
            El pago fue cancelado por el usuario.
          </p>
          <button
            onClick={handleRetry}
            className="wpay-mt-4 wpay-rounded-lg wpay-border wpay-border-gray-300 wpay-px-6 wpay-py-2 wpay-text-sm wpay-font-medium wpay-transition-colors hover:wpay-bg-gray-50"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Footer seguridad */}
      <p className="wpay-mt-2 wpay-text-center wpay-text-xs wpay-text-gray-400">
        Orden: {payload.buyOrder} | Sesión: {payload.sessionId}
      </p>
      <div className="wpay-mt-6 wpay-flex wpay-items-center wpay-justify-center wpay-gap-1 wpay-text-xs wpay-text-gray-400">
        <svg className="wpay-h-3 wpay-w-3" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
            clipRule="evenodd"
          />
        </svg>
        Pago seguro con Transbank Webpay
      </div>
      
      <p className="wpay-mt-2 wpay-text-center wpay-text-xs wpay-text-gray-400">
        Power by <a href="https://www.apofis.cl" target="_blank" rel="noopener noreferrer">Apofis</a>
      </p>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Componente público (provee Redux + React Query)                    */
/* ------------------------------------------------------------------ */

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
    mutations: { retry: 0 },
  },
});

/**
 * Componente principal de Webpay.
 *
 * Incluye sus propios providers (Redux + React Query) para funcionar
 * de forma autónoma dentro de cualquier aplicación React.
 */
export const WebpayComponent: React.FC<WebpayComponentProps> = (props) => {
  const store = useMemo(() => createWebpayStore(), []);

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <WebpayInner {...props} />
      </QueryClientProvider>
    </Provider>
  );
};
