import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  root: path.resolve(__dirname, "demo"),
  resolve: {
    alias: {
      "@apofis/webpay-ui": path.resolve(__dirname, "src/index.ts"),
    },
  },
  server: {
    port: 5173,
    open: true,
  },
});
