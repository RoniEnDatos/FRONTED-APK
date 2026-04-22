// src/api/inspeccionApi.js
// ==========================================================
// API: INSPECCIONES DE EPP
// ----------------------------------------------------------
// Incluye:
// - Procesos disponibles
// - Catálogos por proceso
// - Registrar inspección
// - Historial de inspecciones del usuario
// - Detalle de reporte
// ==========================================================

import { httpGet, httpPost } from "./http";

// ==========================================================
// OBTENER TIPOS DE PROCESO DE INSPECCIÓN
// ----------------------------------------------------------
export function getProcesosInspeccion() {
  return httpGet("/inspeccion/procesos");
}

// ==========================================================
// OBTENER CATÁLOGOS Y ACTIVOS SEGÚN PROCESO
// ----------------------------------------------------------
export function getCatalogosPorProceso(procesoId) {
  return httpGet(`/inspeccion/proceso/${procesoId}/catalogos-activos`);
}

// ==========================================================
// REGISTRAR INSPECCIÓN
// ----------------------------------------------------------
export function registrarInspeccion(payload) {
  return httpPost("/inspeccion/registrar", payload);
}

// ==========================================================
// HISTORIAL DEL USUARIO
// ----------------------------------------------------------
export function getMisReportes() {
  return httpGet("/inspeccion/reporteHistorial/misReportes");
}

// ==========================================================
// HISTORIAL GENERAL (SUPERUSUARIOS)
// ----------------------------------------------------------
export function getHistorialGeneral({
  estado = null,
  page = 1,
  limit = 10,
}) {
  return httpGet("/inspeccion/reporteHistorial/", {
    estado,
    page,
    limit,
  });
}

// ==========================================================
// DETALLE DE REPORTE
// ----------------------------------------------------------
export function getDetalleReporte(id) {
  return httpGet(`/inspeccion/reporteHistorial/${id}/detalle`);
}
