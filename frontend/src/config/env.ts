import type { WebpayTheme } from "../types";

/**
 * Configuración de UI leída desde variables de entorno.
 * Solo maneja: API URL, logo, colores, textos y return URL.
 * Los datos de transacción se pasan siempre vía payload JSON.
 */

// Vite reemplaza import.meta.env.VITE_* de forma estática.
// Acceso dinámico (bracket notation) no funciona → se lee cada variable directamente.
const env = {
  apiUrl: import.meta.env.VITE_WEBPAY_API_URL as string | undefined,
  apiToken: import.meta.env.VITE_WEBPAY_API_TOKEN as string | undefined,
  logoUrl: import.meta.env.VITE_WEBPAY_LOGO_URL as string | undefined,
  logoSize: import.meta.env.VITE_WEBPAY_LOGO_SIZE as string | undefined,
  returnUrl: import.meta.env.VITE_WEBPAY_RETURN_URL as string | undefined,
  buttonText: import.meta.env.VITE_WEBPAY_BUTTON_TEXT as string | undefined,
  title: import.meta.env.VITE_WEBPAY_TITLE as string | undefined,
  primaryColor: import.meta.env.VITE_WEBPAY_PRIMARY_COLOR as string | undefined,
  secondaryColor: import.meta.env.VITE_WEBPAY_SECONDARY_COLOR as string | undefined,
  successColor: import.meta.env.VITE_WEBPAY_SUCCESS_COLOR as string | undefined,
  errorColor: import.meta.env.VITE_WEBPAY_ERROR_COLOR as string | undefined,
  bgColor: import.meta.env.VITE_WEBPAY_BG_COLOR as string | undefined,
  textColor: import.meta.env.VITE_WEBPAY_TEXT_COLOR as string | undefined,
};

export const envConfig = {
  get apiUrl(): string {
    return env.apiUrl || "undefined";
  },
  get apiToken(): string {
    return env.apiToken || "";
  },
  get logoUrl(): string {
    return env.logoUrl || "undefined";
  },
  get logoSize(): number {
    return parseInt(env.logoSize || "40", 10);
  },
  get returnUrl(): string {
    return env.returnUrl || "undefined";
  },
  get buttonText(): string {
    return env.buttonText || "undefined";
  },
  get title(): string {
    return env.title || "undefined";
  },
  get theme(): WebpayTheme {
    return {
      primaryColor: env.primaryColor,
      secondaryColor: env.secondaryColor,
      successColor: env.successColor,
      errorColor: env.errorColor,
      backgroundColor: env.bgColor,
      textColor: env.textColor,
    };
  },
};
