/**
 * Tipos principales para @apofis/webpay-ui
 */

/** Estado de una transacción */
export type TransactionStatus =
  | "idle"
  | "creating"
  | "redirecting"
  | "confirming"
  | "success"
  | "error"
  | "timeout"
  | "cancelled";

/** Respuesta al crear transacción */
export interface CreateTransactionResponse {
  token: string;
  url: string;
}

/** Respuesta al confirmar transacción */
export interface ConfirmTransactionResponse {
  status: string;
  amount: number;
  authorization_code: string;
  buy_order: string;
  session_id: string;
  card_number: string;
  transaction_date: string;
  payment_type: string;
  installments_number: number;
  vci: string;
}

/** Datos para crear transacción */
export interface CreateTransactionRequest {
  buy_order: string;
  session_id: string;
  amount: number;
  return_url: string;
}

/** Datos para confirmar transacción */
export interface ConfirmTransactionRequest {
  token: string;
}

/** Tema personalizable del componente */
export interface WebpayTheme {
  primaryColor?: string;
  secondaryColor?: string;
  successColor?: string;
  errorColor?: string;
  backgroundColor?: string;
  textColor?: string;
  borderRadius?: string;
  fontFamily?: string;
}

/** Props del componente principal */
export interface WebpayComponentProps {
  /** URL base del backend API (default: env VITE_WEBPAY_API_URL) */
  apiUrl?: string;
  /** URL del logo a mostrar (default: env VITE_WEBPAY_LOGO_URL) */
  logoUrl?: string;
  /** Tema personalizable (default: env VITE_WEBPAY_*_COLOR) */
  theme?: WebpayTheme;
  /** Datos del pedido */
  buyOrder: string;
  /** ID de sesión */
  sessionId: string;
  /** Monto a pagar */
  amount: number;
  /** URL de retorno tras pago (default: env VITE_WEBPAY_RETURN_URL) */
  returnUrl?: string;
  /** Texto del botón de pago */
  buttonText?: string;
  /** Callback al éxito */
  onSuccess?: (data: ConfirmTransactionResponse) => void;
  /** Callback al error */
  onError?: (error: Error) => void;
  /** Callback al cancelar */
  onCancel?: () => void;
  /** Mostrar detalle de la transacción */
  showDetails?: boolean;
  /** Clase CSS adicional */
  className?: string;
}

/** Estado del slice de Redux */
export interface WebpayState {
  status: TransactionStatus;
  token: string | null;
  url: string | null;
  transactionResult: ConfirmTransactionResponse | null;
  error: string | null;
}
