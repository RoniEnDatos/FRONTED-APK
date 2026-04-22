// src/pages/HistorialInspecciones.jsx
// ==========================================================
// HISTORIAL DE INSPECCIONES
// - Vista para coordinadores, supervisores, jefes y gerencia
// - Usa permisos del backend para mostrar solo lo que el usuario
//   puede ver según su cargo o jerarquía
// - Diseño minimalista, con íconos sutiles
// - Paginación y filtrado manejados por backend
// ==========================================================

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, Search, Eye } from "lucide-react";

import SpinnerBase from "../components/base/SpinnerBase";
import { getHistorialGeneral } from "../api/inspeccionApi";

// ==========================================================
// BADGE DE ESTADO
// ==========================================================
function StatusBadge({ estado }) {
  if (!estado) {
    return (
      <span className="inline-flex items-center rounded-full border border-gray-200 px-2 py-0.5 text-[11px] text-gray-500">
        Sin estado
      </span>
    );
  }

  const base =
    "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium border";

  const estilosPorEstado = {
    Pendiente: "border-amber-200 bg-amber-50 text-amber-700",
    Hallazgo: "border-gray-300 bg-gray-100 text-gray-800",
    Aprobado: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Rechazado: "border-rose-200 bg-rose-50 text-rose-700",
  };

  return (
    <span className={`${base} ${estilosPorEstado[estado]}`}>
      {estado}
    </span>
  );
}

// ==========================================================
// VISTA PRINCIPAL
// ==========================================================
function HistorialInspecciones() {
  const navigate = useNavigate();

  // ==========================================================
  // ESTADO PRINCIPAL
  // ==========================================================
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [estado, setEstado] = useState(null); // filtro backend
  const [page, setPage] = useState(1);        // paginación backend

  const [busquedaInspector, setBusquedaInspector] = useState("");
  const [loading, setLoading] = useState(true);

  // ==========================================================
  // CARGA DESDE BACKEND (FILTRADO + PAGINACIÓN)
  // ==========================================================
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await getHistorialGeneral({
          estado,
          page,
          limit: 10,
        });

        setData(res.data);
        setPagination(res.pagination);
      } catch (error) {
        console.error("Error cargando historial:", error);
        setData([]);
        setPagination(null);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [estado, page]);

  // ==========================================================
  // LOADING
  // ==========================================================
  if (loading) {
    return <SpinnerBase />;
  }

  // ==========================================================
  // FILTRO DE BÚSQUEDA (LOCAL Y LIVIANO)
  // ==========================================================
  const dataFiltrada = data.filter((r) => {
    if (!busquedaInspector.trim()) return true;
    return r.inspector
      .toLowerCase()
      .includes(busquedaInspector.toLowerCase());
  });

  const chipsEstado = [
    { label: "Todos", value: null },
    { label: "Pendiente", value: "Pendiente" },
    { label: "Hallazgo", value: "Hallazgo" },
    { label: "Aprobado", value: "Aprobado" },
    { label: "Rechazado", value: "Rechazado" },
  ];

  return (
    <div className="p-6 bg-gray-100 min-h-screen flex justify-center">
      <div className="w-full max-w-7xl flex flex-col gap-4">

        {/* ======================================================
            ENCABEZADO + FILTROS
           ====================================================== */}
        <div className="flex flex-col gap-4 bg-white border border-gray-200 rounded-2xl shadow-sm p-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 hidden sm:flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-azul-corporativo)]/10">
                <ClipboardList
                  size={20}
                  className="text-[var(--color-azul-corporativo)]"
                />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <span className="sm:hidden inline-flex">
                    <ClipboardList
                      size={18}
                      className="text-[var(--color-azul-corporativo)]"
                    />
                  </span>
                  <span>Historial de Inspecciones</span>
                </h1>
                <p className="text-xs md:text-sm text-gray-500 mt-1">
                  Histórico de inspecciones realizadas
                </p>
              </div>
            </div>

            {/* Búsqueda por inspector */}
            <div className="w-full md:w-64">
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-2 flex items-center">
                  <Search size={14} className="text-gray-400" />
                </span>
                <input
                  type="text"
                  placeholder="Buscar por 'Realizado por'..."
                  value={busquedaInspector}
                  onChange={(e) => setBusquedaInspector(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 pl-7 pr-3 py-2 text-sm outline-none focus:border-[var(--color-azul-corporativo)] focus:ring-1 focus:ring-[var(--color-azul-corporativo)]"
                />
              </div>
            </div>
          </div>

          {/* Chips de estado (BACKEND) */}
          <div className="flex flex-wrap gap-2">
            {chipsEstado.map((chip) => {
              const activo = estado === chip.value;

              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    setEstado(chip.value);
                    setPage(1); 
                  }}
                  className={[
                    "rounded-full border px-3 py-1 text-xs md:text-[13px] transition",
                    activo
                      ? "bg-[var(--color-azul-corporativo)] text-white border-[var(--color-azul-corporativo)] shadow-sm"
                      : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50",
                  ].join(" ")}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ======================================================
            TABLA
           ====================================================== */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-4 md:p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-500">
                  <th className="py-2.5 px-2 text-left font-medium">Fecha</th>
                  <th className="py-2.5 px-2 text-left font-medium">Realizado por</th>
                  <th className="py-2.5 px-2 text-left font-medium hidden md:table-cell">
                    Tipo de inspección
                  </th>
                  <th className="py-2.5 px-2 text-left font-medium hidden sm:table-cell">
                    Estado
                  </th>
                  <th className="py-2.5 px-2 text-left font-medium hidden md:table-cell">
                    Fotos
                  </th>
                  <th className="py-2.5 px-2 text-left font-medium hidden lg:table-cell">
                    Responsable de aprobación
                  </th>
                  <th className="py-2.5 px-2 text-left font-medium">Acción</th>
                </tr>
              </thead>

              <tbody>
                {dataFiltrada.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-sm text-gray-500">
                      No se encontraron inspecciones.
                    </td>
                  </tr>
                ) : (
                  dataFiltrada.map((r) => (
                    <tr
                      key={r.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition"
                    >
                      <td className="py-2.5 px-2 text-xs md:text-sm text-gray-700">
                        {new Date(r.fechaInspeccion).toLocaleDateString("es-PE")}
                      </td>

                      <td className="py-2.5 px-2">
                        <div className="flex flex-col">
                          <span className="text-xs md:text-sm font-medium text-gray-800">
                            {r.inspector}
                          </span>
                          <span className="text-[11px] text-gray-500 md:hidden">
                            {r.tipoInspeccionNombre}
                          </span>
                        </div>
                      </td>

                      <td className="hidden md:table-cell py-2.5 px-2 text-xs text-gray-700">
                        {r.tipoInspeccionNombre}
                      </td>

                      <td className="hidden sm:table-cell py-2.5 px-2">
                        <StatusBadge estado={r.estado} />
                      </td>

                      <td className="hidden md:table-cell py-2.5 px-2 text-xs text-gray-700">
                        {r.totalFotos}
                      </td>

                      <td className="hidden lg:table-cell py-2.5 px-2 text-xs text-gray-700">
                        {r.aprobador || "—"}
                      </td>

                      <td className="py-2.5 px-2">
                        <button
                          onClick={() =>
                            navigate(`/inspecciones/reporte/${r.id}`)
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 hover:border-[var(--color-azul-corporativo)] hover:text-[var(--color-azul-corporativo)] hover:bg-[var(--color-azul-corporativo)]/5 transition"
                        >
                          <Eye size={14} />
                          <span>Ver detalle</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* ======================================================
              PAGINACIÓN
             ====================================================== */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from(
                { length: pagination.totalPages },
                (_, i) => i + 1
              ).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 rounded-lg border text-sm ${
                    p === page
                      ? "bg-[var(--color-azul-corporativo)] text-white border-[var(--color-azul-corporativo)]"
                      : "bg-white border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HistorialInspecciones;
