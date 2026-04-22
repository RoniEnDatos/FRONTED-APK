// src/hooks/useAprobaciones.js
import { useCallback, useEffect, useState } from "react";
import { getHistorialAprobacion } from "../api/inspeccionAprobacionApi";

export function useAprobaciones() {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [estado, setEstado] = useState("Pendiente"); // ← estado activo
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getHistorialAprobacion({
        estado,
        page,
        limit: 10,
      });

      setData(res.data);
      setPagination(res.pagination);
    } catch (err) {
      console.error("Error cargando aprobaciones:", err);
      setData([]);
      setPagination(null);
    } finally {
      setLoading(false);
    }
  }, [estado, page]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return {
    data,
    pagination,
    estado,
    setEstado,
    page,
    setPage,
    loading,
    refetch: cargar,
  };
}
