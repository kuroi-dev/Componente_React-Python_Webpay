import React from "react";
import { createRoot, type Root } from "react-dom/client";
import { WebpayComponent } from "./components/WebpayComponent";
import type { WebpayPayload, ConfirmTransactionResponse } from "./types";

/** Opciones adicionales para openWebpay */
export interface OpenWebpayOptions {
  /** Elemento donde montar el componente. Si no se indica, se crea un overlay. */
  container?: HTMLElement;
  /** Callback al pago exitoso */
  onSuccess?: (data: ConfirmTransactionResponse) => void;
  /** Callback al error */
  onError?: (error: Error) => void;
  /** Callback al cancelar */
  onCancel?: () => void;
  /** Mostrar detalle de la transacción */
  showDetails?: boolean;
}

let currentRoot: Root | null = null;
let currentContainer: HTMLElement | null = null;
let isOverlay = false;

/**
 * Monta el componente Webpay de forma imperativa.
 *
 * @example
 * ```ts
 * import { openWebpay } from "apofis-webpay-frontend";
 *
 * openWebpay(
 *   {
 *     buyOrder: "ORD-001",
 *     sessionId: "sess-abc",
 *     amount: 15000,
 *     items: [
 *       { name: "Producto A", quantity: 1, unitPrice: 10000 },
 *       { name: "Producto B", quantity: 2, unitPrice: 2500 },
 *     ],
 *     customerName: "Juan Pérez",
 *   },
 *   {
 *     onSuccess: (result) => console.log("Pago exitoso", result),
 *     onError: (err) => console.error("Error", err),
 *   }
 * );
 * ```
 */
export function openWebpay(
  payload: WebpayPayload,
  options: OpenWebpayOptions = {},
): void {
  // Limpiar instancia anterior
  destroyWebpay();

  const { container, onSuccess, onError, onCancel, showDetails } = options;

  // Determinar contenedor
  if (container) {
    currentContainer = container;
    isOverlay = false;
  } else {
    // Crear overlay fullscreen
    const overlay = document.createElement("div");
    overlay.id = "wpay-overlay";
    overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 99999;
      display: flex; align-items: center; justify-content: center;
      background: rgba(0,0,0,0.5);
    `;
    document.body.appendChild(overlay);
    currentContainer = overlay;
    isOverlay = true;
  }

  currentRoot = createRoot(currentContainer);
  currentRoot.render(
    <WebpayComponent
      payload={payload}
      onSuccess={(data) => {
        onSuccess?.(data);
      }}
      onError={(err) => {
        onError?.(err);
      }}
      onCancel={() => {
        onCancel?.();
        destroyWebpay();
      }}
      showDetails={showDetails}
    />,
  );
}

/**
 * Desmonta el componente Webpay si está montado.
 */
export function destroyWebpay(): void {
  if (currentRoot) {
    currentRoot.unmount();
    currentRoot = null;
  }
  if (currentContainer && isOverlay) {
    currentContainer.remove();
  }
  currentContainer = null;
  isOverlay = false;
}
