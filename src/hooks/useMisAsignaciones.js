// src/hooks/useMisAsignaciones.js
// ==========================================================
// HOOK: useMisAsignaciones
// ----------------------------------------------------------
// Responsabilidad:
// - Encapsular la lógica de carga de los activos asignados
//   al usuario actual.
// Implementación:
// - Utiliza el hook genérico useApi.
// - Internamente llama a getMisAsignaciones (capa de API).
// Beneficios:
// - La UI solo consume data, loading y error.
// - Si cambia el endpoint o la lógica, se modifica este hook
//   sin tocar los componentes de presentación.
// ==========================================================

import { useApi } from "./useApi";
import { getMisAsignaciones } from "../api/asignacionApi";

export function useMisAsignaciones() {
  // No se necesitan dependencias dinámicas en este caso.
  const { data, loading, error, refetch } = useApi(getMisAsignaciones, []);

  return {
    asignaciones: data || [],
    loadingAsignaciones: loading,
    errorAsignaciones: error,
    refetchAsignaciones: refetch,
  };
}
