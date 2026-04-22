// src/api/cuadrillaApi.js
// ==========================================================
// API - CUADRILLA
// ==========================================================

import { httpGet } from "./http";

/*
  /api/cuadrilla/me
  Retorna contexto mínimo de cuadrilla del usuario autenticado
*/
export async function cuadrillaMeApi() {
  return httpGet("/cuadrilla/me");
}

/*
  /api/cuadrilla/me/usuarios
  Retorna integrantes de la cuadrilla del usuario autenticado
  (idealmente ya excluye al usuario que pasa lista desde backend)
*/
export async function cuadrillaMeUsuariosApi() {
  return httpGet("/cuadrilla/me/usuarios");
}

/*
  /api/cuadrilla/asignacionPermiso/{cuadrillaId}
  Retorna las tareas/acciones asignadas a una cuadrilla
*/
export async function cuadrillaAsignacionPermisoApi(cuadrillaId) {
  return httpGet(`/cuadrilla/asignacionPermiso/${cuadrillaId}`);
}
