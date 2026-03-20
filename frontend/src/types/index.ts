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

/** Datos para crear transacción (backend valida SKUs contra sus precios) */
export interface CreateTransactionRequest {
  buy_order: string;
  session_id: string;
  amount: number;
  items: { sku: string; quantity: number }[];
  amount: number;
  items: { sku: string; quantity: number }[];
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

/** ItSKU del producto (identificador único en el backend) */
  sku: string;
  /** em de producto en la orden */
export interface WebpayProductItem {
  /** SKU del producto (identificador único en el backend) */
  sku: string;
  /** Nombre del producto o servicio */
  name: string;
  /** Descripción (opcional) */
  description?: string;
  /** Cantidad */
  quantity: number;
  /** Precio unitario */
  unitPrice: number;
}

/**
 * JSON payload que se envía al componente con todos los datos de la transacción.
 * Este es el objeto que se pasa a openWebpay() o al componente.
 */
export interface WebpayPayload {
  /** Identificador único de la orden de compra */
  buyOrder: string;
  /** Identificade la compra (obligatorio: con SKU para validación en backend) */
  itemsnId: string;
  /** Monto total a pagar (CLP) */
  amount: number;
  /** Productos de la compra (obligatorio: con SKU para validación en backend) */
  items: WebpayProductItem[];
  /** Nombre del cliente (opcional) */
  customerName?: string;
  /** Email del cliente (opcional) */
  customerEmail?: string;
  /** Datos adicionales que el consumidor quiera adjuntar */
  metadata?: Record<string, unknown>;
}

/** Props del componente principal */
export interface WebpayComponentProps {
  /** JSON con los datos de la transacción */
  payload: WebpayPayload;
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
