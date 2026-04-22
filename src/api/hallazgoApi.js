// src/api/hallazgoApi.js
// ==========================================================
// API: GESTIÓN DE HALLAZGOS
// ----------------------------------------------------------
// Incluye operaciones críticas:
// - Marcar reemplazo (coordinador)
// - Confirmar reemplazo (autor)
// Cada llamada utiliza httpPut para mantener consistencia.
// ==========================================================

import { httpPut } from "./http";

// ==========================================================
// MARCAR HALLAZGO PARA REEMPLAZO (COORDINADOR)
// ----------------------------------------------------------
// hallazgoId: entero
// payload: objeto con detalles de la acción
// ==========================================================
export function marcarReemplazoApi(hallazgoId, payload) {
  return httpPut(`/hallazgo/${hallazgoId}/marcarReemplazo`, payload);
}

// ==========================================================
// CONFIRMAR REEMPLAZO SUBIENDO EVIDENCIA (AUTOR)
// ----------------------------------------------------------
// Esta acción se usa para completar la gestión del hallazgo.
// ==========================================================
export function confirmarReemplazoApi(hallazgoId, payload) {
  return httpPut(`/hallazgo/${hallazgoId}/confirmarReemplazo`, payload);
}
