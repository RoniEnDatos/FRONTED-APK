// src/hooks/useMisReportes.js
// ==========================================================
// HOOK: useMisReportes
// ----------------------------------------------------------
// Responsabilidad:
// - Encapsular la carga de reportes de inspección realizados
//   por el usuario autenticado.
// Implementación:
// - Usa useApi sobre getMisReportes.
// ==========================================================

import { useApi } from "./useApi";
import { getMisReportes } from "../api/inspeccionApi";

export function useMisReportes() {
  const { data, loading, error, refetch } = useApi(getMisReportes, []);

  return {
    reportes: data || [],
    loadingReportes: loading,
    errorReportes: error,
    refetchReportes: refetch,
  };
}
