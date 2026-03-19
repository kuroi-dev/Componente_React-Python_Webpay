import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import { WebpayComponent, openWebpay } from "../src";
import type { WebpayPayload, ConfirmTransactionResponse } from "../src";

function Demo() {
  const [orderId] = useState(`ord-${Date.now()}`);
  const [sessionId] = useState(`sess-${Date.now()}`);

  // Payload JSON con los datos de la transacción
  const payload: WebpayPayload = {
    buyOrder: orderId,
    sessionId: sessionId,
    amount: 15000,
  };

  return (
    <div style={{ padding: "2rem", maxWidth: 520, margin: "0 auto" }}>
      <h1
        style={{
          color: "#fff",
          textAlign: "center",
          marginBottom: "0.5rem",
          fontSize: "1.5rem",
          fontWeight: 700,
        }}
      >
        Demo - Webpay Component
      </h1>
      <p
        style={{
          color: "rgba(255,255,255,0.8)",
          textAlign: "center",
          marginBottom: "2rem",
          fontSize: "0.875rem",
        }}
      >
        Componente de pago aislado
      </p>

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

      <p
        style={{
          color: "rgba(255,255,255,0.5)",
          textAlign: "center",
          marginTop: "1.5rem",
          fontSize: "0.75rem",
        }}
      >
        Orden: {orderId} | Sesión: {sessionId}
      </p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Demo />
  </React.StrictMode>
);
