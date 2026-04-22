// src/api/http.js
// ==========================================================
// WRAPPERS HTTP GENÉRICOS
// ----------------------------------------------------------
// Objetivo:
// - Evitar duplicar "const res = await apiClient...; return res.data;"
// - Centralizar patrones de manejo de errores si en un futuro
//   quieres estandarizar mensajes.
// - Mantener tipado y lectura clara en módulos de API.
// ==========================================================

import apiClient from "./client";

// ==========================================================
// PETICIONES GET
// ----------------------------------------------------------
// url: string con el endpoint (por ejemplo "/auth/me")
// params: objeto opcional con query params
// ==========================================================
export async function httpGet(url, params) {
  const response = await apiClient.get(url, { params });
  return response.data;
}

// ==========================================================
// PETICIONES POST
// ----------------------------------------------------------
// body: payload a enviar en el cuerpo de la petición
// ==========================================================
export async function httpPost(url, body) {
  const response = await apiClient.post(url, body);
  return response.data;
}

// ==========================================================
// PETICIONES PUT
// ==========================================================
export async function httpPut(url, body) {
  const response = await apiClient.put(url, body);
  return response.data;
}

// ==========================================================
// PETICIONES DELETE
// ==========================================================
export async function httpDelete(url) {
  const response = await apiClient.delete(url);
  return response.data;
}
