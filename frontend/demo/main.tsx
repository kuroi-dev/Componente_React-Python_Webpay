import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import { WebpayComponent } from "../src";

function Demo() {
  const [amount, setAmount] = useState(15000);
  const [orderId] = useState(`ord-${Date.now()}`);
  const [sessionId] = useState(`sess-${Date.now()}`);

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
        Componente funcionando de forma independiente (sin proyecto React externo)
      </p>

      {/* Control de monto para pruebas */}
      <div
        style={{
          background: "rgba(255,255,255,0.15)",
          borderRadius: 12,
          padding: "1rem",
          marginBottom: "1.5rem",
          backdropFilter: "blur(10px)",
        }}
      >
        <label
          style={{ color: "#fff", fontSize: "0.875rem", display: "block", marginBottom: 8 }}
        >
          Monto de prueba (CLP):
        </label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          min={1}
          style={{
            width: "100%",
            padding: "0.5rem 0.75rem",
            borderRadius: 8,
            border: "1px solid rgba(255,255,255,0.3)",
            background: "rgba(255,255,255,0.2)",
            color: "#fff",
            fontSize: "1rem",
            outline: "none",
          }}
        />
      </div>

      {/* Componente Webpay */}
      <WebpayComponent
        apiUrl="http://localhost:8000"
        buyOrder={orderId}
        sessionId={sessionId}
        amount={amount}
        returnUrl={window.location.href}
        onSuccess={(data) => {
          console.log("✅ Pago exitoso:", data);
          alert(`Pago exitoso!\nOrden: ${data.buy_order}\nMonto: $${data.amount}`);
        }}
        onError={(error) => {
          console.error("❌ Error:", error.message);
        }}
        onCancel={() => {
          console.log("⚠️ Pago cancelado");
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
