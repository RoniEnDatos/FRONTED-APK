// src/api/client.js
// ==========================================================
// CLIENTE AXIOS CENTRALIZADO
// ----------------------------------------------------------
// Responsabilidades:
// - Definir la URL base de la API de forma robusta.
// - Configurar headers comunes.
// - Adjuntar automáticamente el token JWT en cada petición.
// - Manejar errores de forma centralizada (logging básico).
// - Servir como única instancia de Axios en toda la app.
// ==========================================================

import axios from "axios";

// ==========================================================
// CONSTRUCCIÓN ROBUSTA DE LA BASE URL
// ----------------------------------------------------------
// Se toma la variable de entorno VITE_API_BASE_URL.
// Ejemplo esperado: https://192.168.18.99:8000
// Luego se asegura que no termine en "/" para concatenar "/api".
// ==========================================================
const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

// Elimina cualquier "/" al final para evitar "///api"
const NORMALIZED_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

// Se asume que el backend expone sus endpoints bajo el prefijo "/api"
export const BASE_API_URL = `${NORMALIZED_BASE_URL}/api`;

// ==========================================================
// INSTANCIA AXIOS
// ----------------------------------------------------------
// timeout: evita que la app se quede colgada indefinidamente
// headers: se definen los más comunes a nivel global
// ==========================================================
const apiClient = axios.create({
  baseURL: BASE_API_URL,
  timeout: 15000, // 15 segundos, ajustable según tu realidad
  headers: {
    "Content-Type": "application/json",
  },
});

// ==========================================================
// INTERCEPTOR DE REQUEST
// ----------------------------------------------------------
// Antes de cada petición:
// - Lee el token desde localStorage.
// - Si existe, lo agrega en el header Authorization.
// ==========================================================
apiClient.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    } catch (error) {
      console.error("Error leyendo token desde localStorage:", error);
      return config;
    }
  },
  (error) => {
    // Errores al preparar la petición (antes de enviar)
    console.error("Error en interceptor de request:", error);
    return Promise.reject(error);
  }
);

// ==========================================================
// INTERCEPTOR DE RESPUESTA
// ----------------------------------------------------------
// Objetivo:
// - Estandarizar logging de errores.
// - Detectar estados típicos (401, 403, 500).
// - NO hacer logout automático aquí (de eso se encarga AuthContext).
// ==========================================================
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, config, data } = error.response;
      console.error(
        `Error HTTP ${status} en ${config?.method?.toUpperCase()} ${config?.url}:`,
        data
      );
    } else if (error.request) {
      console.error("No hubo respuesta del servidor:", error.message);
    } else {
      console.error("Error configurando la petición:", error.message);
    }

    // Se mantiene el error original de Axios para no romper código existente
    return Promise.reject(error);
  }
);

export default apiClient;
