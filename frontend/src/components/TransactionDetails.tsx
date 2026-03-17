import React from "react";
import type { ConfirmTransactionResponse } from "../types";

interface TransactionDetailsProps {
  result: ConfirmTransactionResponse;
}

export const TransactionDetails: React.FC<TransactionDetailsProps> = ({
  result,
}) => (
  <div className="wpay-mt-4 wpay-rounded-lg wpay-border wpay-border-gray-200 wpay-bg-gray-50 wpay-p-4 wpay-text-sm">
    <h4 className="wpay-mb-3 wpay-text-base wpay-font-semibold wpay-text-gray-800">
      Detalle de la transacción
    </h4>
    <dl className="wpay-grid wpay-grid-cols-2 wpay-gap-x-4 wpay-gap-y-2">
      <dt className="wpay-text-gray-500">Orden de compra</dt>
      <dd className="wpay-font-medium wpay-text-gray-900">{result.buy_order}</dd>

      <dt className="wpay-text-gray-500">Código de autorización</dt>
      <dd className="wpay-font-medium wpay-text-gray-900">{result.authorization_code}</dd>

      <dt className="wpay-text-gray-500">Monto</dt>
      <dd className="wpay-font-medium wpay-text-gray-900">
        ${result.amount.toLocaleString("es-CL")}
      </dd>

      <dt className="wpay-text-gray-500">Tarjeta</dt>
      <dd className="wpay-font-medium wpay-text-gray-900">
        **** {result.card_number}
      </dd>

      <dt className="wpay-text-gray-500">Fecha</dt>
      <dd className="wpay-font-medium wpay-text-gray-900">
        {new Date(result.transaction_date).toLocaleString("es-CL")}
      </dd>

      <dt className="wpay-text-gray-500">Tipo de pago</dt>
      <dd className="wpay-font-medium wpay-text-gray-900">{result.payment_type}</dd>

      <dt className="wpay-text-gray-500">Cuotas</dt>
      <dd className="wpay-font-medium wpay-text-gray-900">{result.installments_number}</dd>

      <dt className="wpay-text-gray-500">Estado</dt>
      <dd className="wpay-font-medium wpay-text-gray-900">{result.status}</dd>
    </dl>
  </div>
);
