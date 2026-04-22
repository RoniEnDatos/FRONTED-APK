// src/api/userApi.js
// ==========================================================
// API: USUARIO
// ----------------------------------------------------------
// Incluye operaciones referentes a la información del usuario.
// ==========================================================

import { httpGet } from "./http";

// ==========================================================
// OBTENER PERFIL DEL USUARIO (ALIAS DE /auth/me)
// ----------------------------------------------------------
export function getUserProfile() {
  return httpGet("/auth/me");
}
