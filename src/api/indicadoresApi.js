// src/api/indicadoresApi.js
// ==========================================================
// API: INDICADORES
// ----------------------------------------------------------
// Incluye:
// - Indicador general
// - Indicador por usuario
// - Ubicaciones para mapa
// - Certificaciones
// Todas las funciones soportan parámetros opcionales para
// filtros y paginación, utilizando httpGet.
// ==========================================================

import { httpGet } from "./http";

// ==========================================================
// INDICADOR GENERAL
// ----------------------------------------------------------
// params: objeto opcional con filtros
// ==========================================================
export function getIndicadorGeneral(params = {}) {
  return httpGet("/inspeccion/indicadores/general", params);
}

// ==========================================================
// INDICADOR POR USUARIO
// ----------------------------------------------------------
export function getIndicadorPorUsuario(params = {}) {
  return httpGet("/inspeccion/indicadores/usuarios", params);
}

// ==========================================================
// UBICACIÓN DE REPORTES PARA MAPA
// ----------------------------------------------------------
export function getReporteUbicaciones(params = {}) {
  return httpGet("/inspeccion/indicadores/reportes/ubicaciones", params);
}

// ==========================================================
// INDICADOR DE CERTIFICACIONES
// ----------------------------------------------------------
export function getIndicadorCertificaciones(params = {}) {
  return httpGet("/inspeccion/indicadores/certificaciones", params);
}

// ==========================================================
// HALLAZGOS (ACTIVOS / CERRADOS / TODOS)
// ----------------------------------------------------------
// params:
//  - estado: "activo" | "cerrado" | "todos"
//  - fechaInicio?: YYYY-MM-DD
//  - fechaFin?: YYYY-MM-DD
// ==========================================================
export function getHallazgos(params = {}) {
  return httpGet("/inspeccion/indicadores/hallazgos", params);
}
