// src/pages/Asistencia.jsx
// ==========================================================
// ASISTENCIA - MODAL "REPORTE DE INGRESO" (UI + FETCH)
// ----------------------------------------------------------
// Requerimientos (este paso):
// 1) Click en "Generar tarea" abre modal
// 2) Por defecto SOLO se trabaja con:
//    { id: 1, nombre: "Reporte de Ingreso", cantFoto: X }
//    (no se muestran almuerzo / salida / etc)
// 3) En el modal se muestra:
//    - Título: Reporte de Ingreso
//    - Lista de integrantes (solo nombre + apellidos)
//    - Footer estético con:
//        - Un solo botón de cámara
//        - Indicador de progreso: tomadas / cantFoto
//        - Al hacer click incrementa (mock) hasta cantFoto
// 4) No registra en backend aún (solo UI)
// ==========================================================

import React, { useEffect, useMemo, useState } from "react";
import { Camera, ClipboardCheck, Loader2, X, CheckCircle2 } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import PageContainer from "../components/layout/PageContainer";
import SpinnerBase from "../components/base/SpinnerBase";

import {
  cuadrillaAsignacionPermisoApi,
  cuadrillaMeUsuariosApi,
} from "../api/cuadrillaApi";

const REPORTE_INGRESO_ID = 1;

function Asistencia() {
  const { loading: authLoading, cuadrilla } = useAuth();
  const cuadrillaId = cuadrilla?.cuadrillaId ?? null;

  // ========================================================
  // UI: Modal
  // ========================================================
  const [modalOpen, setModalOpen] = useState(false);

  // ========================================================
  // DATA: Tarea "Reporte de Ingreso"
  // ========================================================
  const [tarea, setTarea] = useState(null);
  const [tareaLoading, setTareaLoading] = useState(false);
  const [tareaError, setTareaError] = useState(null);

  // ========================================================
  // DATA: Usuarios (integrantes)
  // ========================================================
  const [usuarios, setUsuarios] = useState([]);
  const [usuariosLoading, setUsuariosLoading] = useState(false);
  const [usuariosError, setUsuariosError] = useState(null);

  // ========================================================
  // UI: Fotos (mock)
  // ========================================================
  const [fotosTomadas, setFotosTomadas] = useState(0);

  const cantFoto = tarea?.cantFoto ?? 0;
  const fotosRestantes = Math.max(cantFoto - fotosTomadas, 0);

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);

  // ========================================================
  // Cargar data al abrir modal
  // - Trae tareas de la cuadrilla, pero SOLO toma id=1
  // - Trae usuarios de mi cuadrilla
  // ========================================================
  useEffect(() => {
    const loadModalData = async () => {
      if (!modalOpen) return;
      if (!cuadrillaId) return;

      setTareaError(null);
      setUsuariosError(null);
      setTareaLoading(true);
      setUsuariosLoading(true);

      // Reset UI de fotos cada vez que se abre el modal
      setFotosTomadas(0);

      try {
        const [tareasRes, usuariosRes] = await Promise.all([
          cuadrillaAsignacionPermisoApi(cuadrillaId),
          cuadrillaMeUsuariosApi(),
        ]);

        const tareasArr = Array.isArray(tareasRes) ? tareasRes : [];

        const ingreso = tareasArr.find((t) => t?.id === REPORTE_INGRESO_ID) || null;

        if (!ingreso) {
          setTarea(null);
          setTareaError(
            "Esta cuadrilla no tiene habilitado el permiso 'Reporte de Ingreso' (id=1)."
          );
        } else {
          setTarea(ingreso);
        }

        const usuariosArr = Array.isArray(usuariosRes) ? usuariosRes : [];
        // UI requerida: solo nombre y apellidos (sin usuario ni ids)
        setUsuarios(
          usuariosArr.map((u) => ({
            nombre: u?.nombre ?? "",
            apellidos: u?.apellidos ?? "",
          }))
        );
      } catch (error) {
        console.error("Error cargando data del modal:", error);
        setTarea(null);
        setUsuarios([]);
        setTareaError("No se pudo cargar el permiso 'Reporte de Ingreso'.");
        setUsuariosError("No se pudieron cargar los integrantes de la cuadrilla.");
      } finally {
        setTareaLoading(false);
        setUsuariosLoading(false);
      }
    };

    loadModalData();
  }, [modalOpen, cuadrillaId]);

  // ========================================================
  // Mock "tomar foto": incrementa hasta cantFoto
  // ========================================================
  const handleTomarFotoMock = () => {
    if (!tarea) return;
    if (cantFoto <= 0) return;
    if (fotosTomadas >= cantFoto) return;

    setFotosTomadas((prev) => prev + 1);
  };

  const progresoLabel = useMemo(() => {
    if (!tarea) return "—";
    if (cantFoto === 0) return "No requiere fotos";
    if (fotosTomadas >= cantFoto) return "Fotos completas";
    return `${fotosTomadas}/${cantFoto} fotos`;
  }, [tarea, cantFoto, fotosTomadas]);

  // ========================================================
  // Auth loading
  // ========================================================
  if (authLoading) return <SpinnerBase />;

  if (!cuadrillaId) {
    return (
      <div className="p-10 text-center text-gray-600">
        No tienes una cuadrilla asignada. Contacta a tu supervisor.
      </div>
    );
  }

  return (
    <PageContainer>
      {/* ======================================================
          HEADER
         ====================================================== */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <ClipboardCheck
                className="text-[var(--color-azul-corporativo)]"
                size={20}
              />
              <span>Asistencia</span>
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Cuadrilla:{" "}
              <span className="font-semibold">
                {cuadrilla?.cuadrillaNombre || `#${cuadrillaId}`}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={openModal}
            className="h-10 px-4 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition"
          >
            Generar tarea
          </button>
        </div>
      </div>

      {/* ======================================================
          MODAL
         ====================================================== */}
      {modalOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/35 z-40 backdrop-blur-[1px]"
            onClick={closeModal}
          />

          {/* Modal container */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Generar tarea
                  </p>
                  <h3 className="text-lg font-bold text-gray-800 mt-1">
                    Reporte de Ingreso
                  </h3>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Pasa lista a tus integrantes y luego adjunta evidencia fotográfica.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="h-10 w-10 rounded-xl border border-gray-200 hover:bg-gray-50 flex items-center justify-center transition"
                  aria-label="Cerrar"
                >
                  <X size={18} className="text-gray-700" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6">
                {/* Estado de carga de tarea */}
                {tareaLoading ? (
                  <div className="flex items-center gap-2 text-gray-600 bg-gray-50 border border-gray-200 rounded-2xl p-4">
                    <Loader2 className="animate-spin" size={18} />
                    <span className="text-sm">Cargando configuración del reporte...</span>
                  </div>
                ) : tareaError ? (
                  <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-2xl p-4">
                    {tareaError}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          Configuración
                        </p>
                        <p className="text-sm text-gray-700 mt-1">
                          Fotos requeridas:{" "}
                          <span className="font-semibold">{cantFoto}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={[
                            "text-xs font-semibold px-3 py-1 rounded-full border",
                            cantFoto === 0
                              ? "bg-white border-gray-200 text-gray-600"
                              : fotosTomadas >= cantFoto
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                              : "bg-white border-gray-200 text-gray-700",
                          ].join(" ")}
                        >
                          {progresoLabel}
                        </span>
                        {cantFoto > 0 && fotosTomadas >= cantFoto && (
                          <CheckCircle2 size={18} className="text-emerald-600" />
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Integrantes */}
                <div className="mt-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Integrantes de la cuadrilla
                    </p>
                    <span className="text-xs text-gray-500">
                      Total: {usuarios.length}
                    </span>
                  </div>

                  {usuariosLoading ? (
                    <div className="mt-3 flex items-center gap-2 text-gray-600">
                      <Loader2 className="animate-spin" size={18} />
                      <span className="text-sm">Cargando integrantes...</span>
                    </div>
                  ) : usuariosError ? (
                    <div className="mt-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-2xl p-4">
                      {usuariosError}
                    </div>
                  ) : usuarios.length === 0 ? (
                    <div className="mt-3 text-sm text-gray-600">
                      No hay integrantes para mostrar.
                    </div>
                  ) : (
                    <div className="mt-3 rounded-2xl border border-gray-200 bg-white overflow-hidden">
                      <ul className="divide-y divide-gray-100">
                        {usuarios.map((u, idx) => (
                          <li
                            key={`${u.nombre}-${u.apellidos}-${idx}`}
                            className="px-5 py-3 hover:bg-gray-50 transition"
                          >
                            <p className="text-sm font-semibold text-gray-800">
                              {u.nombre} {u.apellidos}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer: 1 solo icono de cámara (mock) */}
              <div className="px-6 py-4 border-t border-gray-100 bg-white">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-sm text-gray-600">
                    {cantFoto > 0 ? (
                      <>
                        Toma evidencia:{" "}
                        <span className="font-semibold">
                          {fotosTomadas}/{cantFoto}
                        </span>{" "}
                        {fotosRestantes > 0
                          ? `(${fotosRestantes} restante${fotosRestantes === 1 ? "" : "s"})`
                          : "(completo)"}
                      </>
                    ) : (
                      "Esta acción no requiere fotos."
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleTomarFotoMock}
                    disabled={!tarea || cantFoto === 0 || fotosTomadas >= cantFoto}
                    className={[
                      "h-11 px-5 rounded-2xl font-semibold transition inline-flex items-center justify-center gap-2",
                      !tarea || cantFoto === 0
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : fotosTomadas >= cantFoto
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-not-allowed"
                        : "bg-[var(--color-azul-corporativo)] text-white hover:opacity-90",
                    ].join(" ")}
                    title="Mock: simula captura de foto"
                  >
                    <Camera size={18} />
                    <span>
                      {cantFoto > 0 && fotosTomadas < cantFoto
                        ? "Tomar foto"
                        : "Fotos completas"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </PageContainer>
  );
}

export default Asistencia;
