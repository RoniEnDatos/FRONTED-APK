import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "fs";

// ==============================
// CONFIGURACIÓN HTTPS LOCAL
// ==============================
// Cambia esta IP por la tuya usada con mkcert
const localIP = "172.20.10.2";

// Rutas de tus certificados generados por mkcert
const keyPath = `C:/mkcert/${localIP}-key.pem`;
const certPath = `C:/mkcert/${localIP}.pem`;

// ==============================
// CONFIGURACIÓN VITE
// ==============================
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: localIP,     // Permite acceso desde tu red
    port: 5173,
    https: {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath),
    },
  },
});
