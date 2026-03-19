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
 * Configuración de UI leída desde variables de entorno.
 * Solo maneja: API URL, logo, colores, textos y return URL.
 * Los datos de transacción se pasan siempre vía payload JSON.
 */
export const envConfig = {
  /** URL del backend API */
  get apiUrl(): string {
    return getEnv("VITE_WEBPAY_API_URL", "REACT_APP_WEBPAY_API_URL") ?? "http://localhost:8000";
  },
  /** URL del logo */
  get logoUrl(): string | undefined {
    return getEnv("VITE_WEBPAY_LOGO_URL", "REACT_APP_WEBPAY_LOGO_URL") || undefined;
  },
  /** URL de retorno tras pago */
  get returnUrl(): string {
    return getEnv("VITE_WEBPAY_RETURN_URL", "REACT_APP_WEBPAY_RETURN_URL") ?? window.location.href;
  },
  /** Texto del botón de pago */
  get buttonText(): string {
    return getEnv("VITE_WEBPAY_BUTTON_TEXT", "REACT_APP_WEBPAY_BUTTON_TEXT") ?? "Pagar con Webpay";
  },
  /** Título del componente */
  get title(): string {
    return getEnv("VITE_WEBPAY_TITLE", "REACT_APP_WEBPAY_TITLE") ?? "Pago Webpay";
  },
  /** Tema visual */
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
