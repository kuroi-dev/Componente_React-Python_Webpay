import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import { WebpayComponent } from "../src";
import type { WebpayPayload } from "../src";

function Demo() {

  // Payload JSON con los datos de la transacción
  // Los SKUs deben coincidir con los registrados en la tabla products del backend
  const payload: WebpayPayload = {
    buyOrder: "ord-000363548",
    sessionId: "sess-000372655",
    amount: 8000,
    customerName: "Cliente de prueba",
    items: [
      { sku: "PROD-A", name: "Producto A", quantity: 1, unitPrice: 3000 },
      { sku: "PROD-B", name: "Producto B", quantity: 2, unitPrice: 1500 },
      { sku: "PROD-C", name: "Producto C", quantity: 1, unitPrice: 2000 },

    ],
  };

  return (
    <div style={{ padding: "2rem", maxWidth: 520, margin: "0 auto" }}>
 


      {/* Componente Webpay con payload JSON */}
      <WebpayComponent
        payload={payload}
        onSuccess={(data) => {
          console.log("Pago exitoso:", data);
          alert(`Pago exitoso!\nOrden: ${data.buy_order}\nMonto: $${data.amount}`);
        }}
        onError={(error) => {
          console.error("Error:", error.message);
        }}
        onCancel={() => {
          console.log("Pago cancelado / volver");
        }}
      />

    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Demo />
  </React.StrictMode>
);
