// ==========================================================
// SISTEMA DE RUTAS CON PROTECCIÓN
// - Redirige al login si no hay token
// - Muestra loader mientras AuthContext carga
// ==========================================================

import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "../components/layout/Layout";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Perfil from "../pages/Perfil";
import InspeccionDetalle from "../pages/InspeccionDetalle";
import DetalleReporte from "../pages/DetalleReporte";
import HistorialInspecciones from "../pages/HistorialInspecciones";
import Usuarios from "../pages/Usuarios";
import Asistencia from "../pages/Asistencia"

import { useAuth } from "../context/AuthContext";
import SpinnerBase from "../components/base/SpinnerBase";

// ==========================================================
// RUTA PRIVADA
// ==========================================================
function PrivateRoute({ children }) {
  const { token, loading } = useAuth();

  if (loading) return <SpinnerBase />;

  return token ? children : <Navigate to="/login" replace />;
}

// ==========================================================
// DEFINICIÓN DE RUTAS
// ==========================================================
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />

      <Route
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Perfil */}
        <Route path="/perfil" element={<Perfil />} />

        {/* Usuarios */}
        <Route path="/usuarios" element={<Usuarios />} />

        <Route path="/asistencia" element={<Asistencia />} /> 
        
        {/* Registrar inspección */}
        <Route path="/inspeccion/:id" element={<InspeccionDetalle />} />

        {/* Detalle de reporte */}
        <Route path="/inspecciones/reporte/:id" element={<DetalleReporte />} />

        {/*  NUEVA RUTA: HISTORIAL GENERAL */}
        <Route
          path="/inspecciones/historial"
          element={<HistorialInspecciones />}
        />
      </Route>

      <Route
        path="*"
        element={
          <div className="p-10 text-center text-xl text-gray-600">
            404 | Página no encontrada
          </div>
        }
      />
    </Routes>
  );
}
