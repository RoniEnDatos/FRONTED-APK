// src/api/asignacionApi.js
// ==========================================================
// API: ASIGNACIÓN DE ACTIVOS
// ----------------------------------------------------------
// Responsabilidades:
// - Obtener activos asignados al usuario autenticado
// - Obtener activos asignados a cualquier usuario (por ID)
// - Centralizar endpoints relacionados a asignaciones
// ==========================================================

import { httpGet } from "./http";

// ==========================================================
// ASIGNACIONES DEL USUARIO LOGUEADO
// GET /asignacionActivo/me
// ==========================================================
export function getMisAsignaciones() {
  return httpGet("/asignacionActivo/me");
}

// ==========================================================
// ASIGNACIONES DE UN USUARIO POR ID (ADMIN / SUPERVISOR)
// GET /asignacionActivo/usuarios/{usuarioId}
// ==========================================================
export function getAsignacionesPorUsuario(usuarioId) {
  return httpGet(`/asignacionActivo/usuarios/${usuarioId}`);
}
