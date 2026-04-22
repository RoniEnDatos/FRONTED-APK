// src/api/inspeccionAprobacionApi.js

import { httpGet, httpPost } from "./http";

// ==========================================================
// HISTORIAL COMPLETO PARA APROBADORES (FILTRADO + PAGINADO)
// ==========================================================
export function getHistorialAprobacion({
  estado = null,
  page = 1,
  limit = 10,
}) {
  return httpGet("/inspeccion/aprobacion/historial", {
    estado,
    page,
    limit,
  });
}

// ==========================================================
// APROBAR REPORTE
// ==========================================================
export function aprobarReporteApi(destId) {
  return httpPost(`/inspeccion/aprobacion/${destId}/aprobar`);
}

// ==========================================================
// RECHAZAR REPORTE
// ==========================================================
export function rechazarReporteApi(destId, motivo) {
  return httpPost(`/inspeccion/aprobacion/${destId}/rechazar`, { motivo });
}
