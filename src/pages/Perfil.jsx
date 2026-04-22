// src/pages/Perfil.jsx
// ==========================================================
// PERFIL DEL USUARIO — Versión optimizada y escalable
// ----------------------------------------------------------
// Responsabilidades:
// - Orquestar la carga de TODA la información del perfil.
// - Centralizar spinners y manejo de errores.
// - Delegar renderizado a componentes presentacionales.
// - Mantener la lógica de negocio fuera de los componentes UI.
// - Renderizar condicionalmente bloques según data disponible.
// ==========================================================

import React from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import PageContainer from "../components/layout/PageContainer";
import SpinnerBase from "../components/base/SpinnerBase";

import ProfileCard from "../components/perfil/ProfileCard";
import TiposInspeccionCard from "../components/inspecciones/TiposInspeccionCard";
import SemanaInspecciones from "../components/inspecciones/SemanaInspecciones";
import PendientesAprobacion from "../components/inspecciones/PendientesAprobacion";

// Hooks de dominio
import { useMisAsignaciones } from "../hooks/useMisAsignaciones";
import { useProcesosInspeccion } from "../hooks/useProcesosInspeccion";
import { useMisReportes } from "../hooks/useMisReportes";
import { useAprobaciones } from "../hooks/useAprobaciones";

// API de acciones
import {
  aprobarReporteApi,
  rechazarReporteApi,
} from "../api/inspeccionAprobacionApi";

function Perfil() {
  const navigate = useNavigate();

  // ==========================================================
  // AUTENTICACIÓN
  // ==========================================================
  const { perfil, loading: authLoading, logout } = useAuth();

  // ==========================================================
  // DATA DEL PERFIL
  // ==========================================================
  const {
    asignaciones,
    loadingAsignaciones,
    errorAsignaciones,
  } = useMisAsignaciones();

  const {
    procesos,
    loadingProcesos,
    errorProcesos,
  } = useProcesosInspeccion();

  const {
    reportes,
    loadingReportes,
    errorReportes,
  } = useMisReportes();

  // ==========================================================
  // APROBACIONES (PAGINADAS)
  // ==========================================================
  const {
    data: aprobaciones,   // Array de registros de aprobación
    pagination,           // Metadata de paginación
    estado,
    setEstado,
    page,
    setPage,
    loading: loadingAprob,
    refetch: refetchAprob,
  } = useAprobaciones();

  // ==========================================================
  // VISIBILIDAD DEL BLOQUE DE APROBACIONES
  // ----------------------------------------------------------
  // Regla de negocio:
  // - Si el backend retorna data vacía => NO renderizar bloque
  // - Esto cubre usuarios no aprobadores y aprobadores sin pendientes
  // ==========================================================
  const mostrarAprobaciones =
    Array.isArray(aprobaciones) && aprobaciones.length > 0;

  // ==========================================================
  // ESTADO LOCAL DE GUARDADO (APROBAR / RECHAZAR)
  // ==========================================================
  const [saving, setSaving] = React.useState(false);

  // ==========================================================
  // HANDLERS DE ACCIÓN
  // ==========================================================
  const handleAprobar = async (id) => {
    try {
      setSaving(true);
      await aprobarReporteApi(id);
      await refetchAprob();
    } finally {
      setSaving(false);
    }
  };

  const handleRechazar = async (id, motivo) => {
    try {
      setSaving(true);
      await rechazarReporteApi(id, motivo);
      await refetchAprob();
    } finally {
      setSaving(false);
    }
  };

  // ==========================================================
  // SPINNER GLOBAL
  // ----------------------------------------------------------
  // Se muestra mientras CUALQUIER fuente de datos esté cargando
  // ==========================================================
  const cargando =
    authLoading ||
    loadingAsignaciones ||
    loadingProcesos ||
    loadingReportes ||
    loadingAprob;

  if (cargando) {
    return (
      <PageContainer>
        <div className="flex justify-center items-center min-h-[60vh]">
          <SpinnerBase size={45} />
        </div>
      </PageContainer>
    );
  }

  // ==========================================================
  // PERFIL INVÁLIDO / SESIÓN ROTA
  // ==========================================================
  if (!perfil) {
    return (
      <PageContainer>
        <div className="flex flex-col justify-center items-center min-h-[60vh]">
          <h2 className="text-2xl font-semibold text-gray-800 mb-3">
            No se pudo cargar tu perfil
          </h2>

          <p className="text-gray-600 max-w-md text-center mb-6">
            Hubo un problema obteniendo tu información.
          </p>

          <button
            onClick={logout}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
          >
            Cerrar sesión
          </button>
        </div>
      </PageContainer>
    );
  }

  // ==========================================================
  // RENDER PRINCIPAL
  // ==========================================================
  return (
    <PageContainer>

      {/* ===================== PERFIL + PROCESOS ===================== */}
      <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-6">
        <div>
          <ProfileCard perfil={perfil} asignaciones={asignaciones} />

          {errorAsignaciones && (
            <p className="mt-2 text-sm text-red-600">
              No se pudieron cargar tus asignaciones.
            </p>
          )}
        </div>

        <div>
          {errorProcesos ? (
            <div className="border border-red-300 bg-red-50 text-red-700 p-4 rounded-lg">
              Hubo un error al cargar tus procesos.
            </div>
          ) : (
            <TiposInspeccionCard
              procesos={procesos}
              navigate={navigate}
            />
          )}
        </div>
      </div>

      {/* ===================== REPORTES SEMANALES ===================== */}
      <div className="w-full">
        {errorReportes ? (
          <div className="border border-red-300 bg-red-50 text-red-700 p-4 rounded-lg">
            No se pudieron cargar tus reportes.
          </div>
        ) : (
          <SemanaInspecciones reportes={reportes} />
        )}
      </div>

      {/* ===================== CONTROL DE APROBACIONES ===================== */}
      {mostrarAprobaciones && (
        <PendientesAprobacion
          data={aprobaciones}
          pagination={pagination}

          estado={estado}
          page={page}

          onEstadoChange={(nuevoEstado) => {
            setEstado(nuevoEstado);
            setPage(1); // Reset de página al cambiar filtro
          }}

          onPageChange={setPage}

          loading={loadingAprob}
          saving={saving}

          onAprobar={handleAprobar}
          onRechazar={handleRechazar}
        />
      )}

    </PageContainer>
  );
}

export default Perfil;
