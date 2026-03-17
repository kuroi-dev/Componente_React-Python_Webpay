import type { WebpayTheme } from "../types";

/**
 * Lee una variable de entorno compatible con Vite y CRA.
 * - Vite: import.meta.env.VITE_*
 * - CRA:  process.env.REACT_APP_*
 */
function getEnv(viteName: string, craName: string): string | undefined {
  // Vite
  if (typeof import.meta !== "undefined" && (import.meta as any).env) {
    return (import.meta as any).env[viteName] as string | undefined;
  }
  // CRA / Node
  if (typeof process !== "undefined" && process.env) {
    return process.env[craName];
  }
  return undefined;
}

/**
 * Configuración por defecto leída desde variables de entorno.
 * Los props pasados al componente siempre tienen prioridad.
 */
export const envConfig = {
  get apiUrl(): string {
    return getEnv("VITE_WEBPAY_API_URL", "REACT_APP_WEBPAY_API_URL") ?? "http://localhost:8000";
  },
  get logoUrl(): string | undefined {
    return getEnv("VITE_WEBPAY_LOGO_URL", "REACT_APP_WEBPAY_LOGO_URL") || undefined;
  },
  get returnUrl(): string {
    return getEnv("VITE_WEBPAY_RETURN_URL", "REACT_APP_WEBPAY_RETURN_URL") ?? window.location.href;
  },
  get theme(): WebpayTheme {
    return {
      primaryColor: getEnv("VITE_WEBPAY_PRIMARY_COLOR", "REACT_APP_WEBPAY_PRIMARY_COLOR"),
      secondaryColor: getEnv("VITE_WEBPAY_SECONDARY_COLOR", "REACT_APP_WEBPAY_SECONDARY_COLOR"),
      successColor: getEnv("VITE_WEBPAY_SUCCESS_COLOR", "REACT_APP_WEBPAY_SUCCESS_COLOR"),
      errorColor: getEnv("VITE_WEBPAY_ERROR_COLOR", "REACT_APP_WEBPAY_ERROR_COLOR"),
      backgroundColor: getEnv("VITE_WEBPAY_BG_COLOR", "REACT_APP_WEBPAY_BG_COLOR"),
      textColor: getEnv("VITE_WEBPAY_TEXT_COLOR", "REACT_APP_WEBPAY_TEXT_COLOR"),
    };
  },
};
