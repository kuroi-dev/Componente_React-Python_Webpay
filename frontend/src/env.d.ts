/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WEBPAY_API_URL?: string;
  readonly VITE_WEBPAY_API_TOKEN?: string;
  readonly VITE_WEBPAY_LOGO_URL?: string;
  readonly VITE_WEBPAY_LOGO_SIZE?: string;
  readonly VITE_WEBPAY_RETURN_URL?: string;
  readonly VITE_WEBPAY_BUTTON_TEXT?: string;
  readonly VITE_WEBPAY_TITLE?: string;
  readonly VITE_WEBPAY_PRIMARY_COLOR?: string;
  readonly VITE_WEBPAY_SECONDARY_COLOR?: string;
  readonly VITE_WEBPAY_SUCCESS_COLOR?: string;
  readonly VITE_WEBPAY_ERROR_COLOR?: string;
  readonly VITE_WEBPAY_BG_COLOR?: string;
  readonly VITE_WEBPAY_TEXT_COLOR?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
