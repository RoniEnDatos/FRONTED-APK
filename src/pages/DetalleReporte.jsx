// ==========================================================
// DETALLE DE REPORTE DE INSPECCIÓN - OPTIMIZADO Y MINIMALISTA
// - Estado del reporte en esquina superior.
// - Preguntas separadas por líneas sutiles.
// - Altura del mapa ajustada.
// - Gestión de Hallazgos en tarjeta separada y elegante.
// ==========================================================

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import apiClient from "../api/client";
import SpinnerBase from "../components/base/SpinnerBase";
import MapaUbicacion from "../components/mapa/MapaUbicacion";

import ModalMarcarReemplazo from "../components/hallazgos/ModalMarcarReemplazo";
import ModalConfirmarReemplazo from "../components/hallazgos/ModalConfirmarReemplazo";

// Componente HallazgoCard (con el diseño minimalista de la primera respuesta)
import HallazgoCard from "../components/hallazgos/HallazgoCard"; 

import {
  FiArrowLeft,
  FiChevronDown,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiAlertTriangle,
  FiMapPin,
} from "react-icons/fi";

// ----------------------------------------------------------
// FORMATEO DE FECHA (Mantenido)
// ----------------------------------------------------------
const formatDate = (d) =>
  new Date(d).toLocaleString("es-PE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function DetalleReporte() {
  const { id } = useParams();
  const navigate = useNavigate();
  const BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const [data, setData] = useState(null);
  const [grouped, setGrouped] = useState({});
  const [loading, setLoading] = useState(true);
  const [fotoZoom, setFotoZoom] = useState(null);

  // Modales
  const [modalReemplazoAbierto, setModalReemplazoAbierto] = useState(false);
  const [modalEvidenciaAbierto, setModalEvidenciaAbierto] = useState(false);
  const [hallazgoActivo, setHallazgoActivo] = useState(null);

  // ==========================================================
  // CARGA INICIAL (Mantenido)
  // ==========================================================
  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiClient.get(
          `/inspeccion/reporteHistorial/${id}/detalle`
        );

        const info = res.data;
        setData(info);

        // Agrupar preguntas por catálogo
        const agrupado = {};
        info.detalles.forEach((d) => {
          if (!agrupado[d.catalogoNombre]) agrupado[d.catalogoNombre] = [];
          agrupado[d.catalogoNombre].push(d);
        });

        setGrouped(agrupado);
      } catch (err) {
        console.error("ERROR cargando detalle de reporte:", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  if (loading) return <SpinnerBase />;
  if (!data) return <div className="p-4">No se encontró el reporte.</div>;

  // ==========================================================
  // ICONO Y COLOR DE ESTADO (Mantenido)
  // ==========================================================
  const EstadoIcon =
    data.estado === "Aprobado"
      ? FiCheckCircle
      : data.estado === "Rechazado"
      ? FiAlertTriangle
      : FiClock;

  const estadoClase =
    data.estado === "Aprobado"
      ? "bg-green-100 text-green-800 border-green-300"
      : data.estado === "Rechazado"
      ? "bg-red-100 text-red-800 border-red-300"
      : "bg-yellow-100 text-yellow-800 border-yellow-300";

  return (
    <>
      {/* ======================================================
          ZOOM FOTO (Mantenido)
      ====================================================== */}
      {fotoZoom && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex justify-center items-center"
          onClick={() => setFotoZoom(null)}
        >
          <img
            src={fotoZoom}
            className="max-w-[90vw] max-h-[90vh] rounded-xl shadow-lg"
            alt="Evidencia en zoom"
          />
        </div>
      )}

      {/* ======================================================
          CONTENEDOR PRINCIPAL - Estructura
      ====================================================== */}
      <div className="min-h-screen bg-gray-100 p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* VOLVER (Mantenido) */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium"
          >
            <FiArrowLeft className="text-xl" /> Volver
          </button>

          {/* TARJETA PRINCIPAL (Contiene todos los datos, excepto Hallazgos) */}
          {/* Usamos 'relative' para posicionar el badge de estado absoluto */}
          <div className="bg-white rounded-xl shadow-lg p-6 space-y-8 relative"> 
            
            {/* ESTADO DEL REPORTE - Posicionado en la esquina superior derecha */}
            <div
              className={`absolute top-0 right-0 mt-6 mr-6 px-4 py-2 rounded-full font-bold text-sm shadow-md ${estadoClase}`}
            >
              <span className="flex items-center gap-1">
                <EstadoIcon className="text-base" /> {data.estado}
              </span>
            </div>

            {/* CABECERA */}
            <div className="space-y-3 pr-24"> {/* Agregamos 'pr-24' para evitar solapamiento con el estado */}
              <h1 className="text-3xl font-extrabold text-gray-900">
                {data.tipoInspeccionNombre}
              </h1>

              <div className="text-gray-700 grid grid-cols-1 md:grid-cols-2 gap-y-1">
                <p>
                  <span className="font-semibold text-gray-500 block uppercase tracking-wider text-xs">Realizado por:</span> 
                  <span className="text-base font-medium">{data.inspector}</span>
                </p>
                <p>
                  <span className="font-semibold text-gray-500 block uppercase tracking-wider text-xs">Fecha de inspección:</span> 
                  <span className="text-base font-medium">{formatDate(data.fechaInspeccion)}</span>
                </p>
                <p>
                  <span className="font-semibold text-gray-500 block uppercase tracking-wider text-xs">Responsable de aprobación:</span> 
                  <span className="text-base font-medium">{data.aprobador || "—"}</span>
                </p>
              </div>
            </div>

            {/* OBSERVACIÓN GENERAL */}
            {data.observacionGeneral && (
              <div className="border-t border-gray-100 pt-4">
                <h2 className="font-bold text-gray-800 mb-1">Observación General</h2>
                <p className="text-gray-600 italic border-l-2 pl-3 border-gray-300">{data.observacionGeneral}</p>
              </div>
            )}

            {/* UBICACIÓN */}
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-xl font-bold mb-3 flex items-center gap-2 text-gray-900">
                <FiMapPin className="text-gray-500" /> Ubicación
              </h2>

              {/* Altura del mapa reducida de h-80 a h-64 */}
              <div className="w-full h-64 rounded-xl overflow-hidden shadow-inner"> 
                <MapaUbicacion latitud={data.latitud} longitud={data.longitud} />
              </div>
            </div>

            {/* ======================================================
                DETALLE DE INSPECCIÓN AGRUPADO POR CATÁLOGO
            ====================================================== */}
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-xl font-bold mb-3 text-gray-900">
                Detalle de Inspección
              </h2>

              {Object.keys(grouped).map((cat) => (
                <details
                  key={cat}
                  className="mb-3 rounded-lg border border-gray-100 overflow-hidden group"
                >
                  <summary className="cursor-pointer px-4 py-3 font-semibold text-gray-800 flex justify-between items-center bg-gray-50 hover:bg-gray-100 transition duration-150">
                    <span>{cat}</span>
                    <FiChevronDown className="text-gray-500 transform transition duration-200 group-open:rotate-180" />
                  </summary>

                  <div className="px-4 py-3 space-y-3 border-t border-gray-100">
                    {grouped[cat].map((d, j) => (
                      <div
                        key={j}
                        // Añadida línea separadora: border-b border-gray-100
                        className="p-3 bg-white flex justify-between items-center text-sm border-b border-gray-100 last:border-b-0" 
                      >
                        <span className="text-gray-700">{d.pregunta}</span>

                        <span
                          className={`font-bold flex items-center gap-1 py-1 px-2 rounded-full text-xs ${
                            d.respuesta === "SI"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                            {d.respuesta}
                        </span>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>

            {/* FOTOS (Diseño original) */}
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-xl font-bold mb-3 text-gray-900">
                Evidencias Fotográficas ({data.fotos.length})
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {data.fotos.map((f, i) => (
                  <div
                    key={i}
                    className="cursor-zoom-in rounded-xl shadow-sm hover:shadow-md transition border border-gray-200 overflow-hidden bg-white"
                    onClick={() => setFotoZoom(`${BASE_URL}${f.foto}`)}
                  >
                    <img
                      src={`${BASE_URL}${f.foto}`}
                      alt={`Evidencia ${i + 1}`}
                      className="h-40 w-full object-cover"
                    />

                    <div className="p-2 text-center text-xs text-gray-700 font-medium border-t border-gray-200">
                      {f.catalogoNombre}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* FIN DE LA TARJETA PRINCIPAL */}

          {/* ======================================================
              TARJETA DE GESTIÓN DE HALLAZGOS (SEPARADA Y ELEGANTE)
          ====================================================== */}
          {data.hallazgos.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">
              
              {/* TÍTULO: Diseño minimalista de alto contraste y limpio */}
              <h2 className="text-2xl font-bold text-gray-900 border-b pb-3 border-gray-100">
                Gestión de Hallazgos
              </h2>
              
              <div className="space-y-4 pt-2">
                {data.hallazgos.map((h) => (
                  <HallazgoCard
                    key={h.id}
                    hallazgo={h}
                    BASE_URL={BASE_URL}
                    onZoom={(foto) => setFotoZoom(foto)}
                    onGestionar={(hall) => {
                      setHallazgoActivo(hall);
                      setModalReemplazoAbierto(true);
                    }}
                    onSubirEvidencia={(hall) => {
                      setHallazgoActivo(hall);
                      setModalEvidenciaAbierto(true);
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ======================================================
          MODALES (Mantenido)
      ====================================================== */}
      <ModalMarcarReemplazo
        abierto={modalReemplazoAbierto}
        onClose={() => setModalReemplazoAbierto(false)}
        hallazgo={hallazgoActivo}
      />

      <ModalConfirmarReemplazo
        abierto={modalEvidenciaAbierto}
        onClose={() => setModalEvidenciaAbierto(false)}
        hallazgo={hallazgoActivo}
      />
    </>
  );
}