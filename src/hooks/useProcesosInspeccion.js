// src/hooks/useProcesosInspeccion.js
// ==========================================================
// HOOK: useProcesosInspeccion
// ----------------------------------------------------------
// Responsabilidad:
// - Encapsular la obtención de los procesos de inspección
//   disponibles para el usuario.
// Implementación:
// - Usa useApi sobre getProcesosInspeccion.
// ==========================================================

import { useApi } from "./useApi";
import { getProcesosInspeccion } from "../api/inspeccionApi";

export function useProcesosInspeccion() {
  const { data, loading, error, refetch } = useApi(getProcesosInspeccion, []);

  return {
    procesos: data || [],
    loadingProcesos: loading,
    errorProcesos: error,
    refetchProcesos: refetch,
  };
}
