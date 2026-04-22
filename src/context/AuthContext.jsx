// src/context/AuthContext.jsx
// ==========================================================
// CONTEXTO DE AUTENTICACIÓN
// ----------------------------------------------------------
// Responsabilidades técnicas principales:
// - Mantener el token JWT y su sincronización con localStorage.
// - Validar expiración del token de forma preventiva.
// - Cargar el perfil del usuario desde /auth/me únicamente si el token es válido.
// - Cargar el contexto de cuadrilla desde /cuadrilla/me para control de vistas.
// - Forzar cierre de sesión cuando el token expira o el backend lo invalida.
// ==========================================================

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { meApi } from "../api/authApi";
import { cuadrillaMeApi } from "../api/cuadrillaApi";

const AuthContext = createContext(null);

// ==========================================================
// UTILIDAD: DECODIFICAR JWT SIN DEPENDER DEL BACKEND
// ==========================================================
const decodeToken = (token) => {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
};

// ==========================================================
// UTILIDAD: VALIDAR SI EL TOKEN ESTÁ EXPIRADO
// ==========================================================
const tokenExpirado = (token) => {
  const decoded = decodeToken(token);
  if (!decoded?.exp) return false;

  const now = Math.floor(Date.now() / 1000);
  return decoded.exp <= now;
};

export function AuthProvider({ children }) {
  // ========================================================
  // ESTADOS PRINCIPALES
  // ========================================================
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [perfil, setPerfil] = useState(null);

  // Contexto adicional para control de vistas por cuadrilla
  // Estructura esperada:
  // { tieneCuadrilla: boolean, cuadrillaId: number|null, cuadrillaNombre: string|null }
  const [cuadrilla, setCuadrilla] = useState(null);

  const [loading, setLoading] = useState(true);

  // ========================================================
  // LOGOUT
  // ========================================================
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setPerfil(null);
    setCuadrilla(null);
  };

  // ========================================================
  // EFECTO PRINCIPAL: VALIDACIÓN Y CARGA DE CONTEXTO
  // --------------------------------------------------------
  // Flujo:
  // 1. Validación local del token.
  // 2. Cargar /auth/me.
  // 3. Cargar /cuadrilla/me (siempre que el token sea válido).
  // ========================================================
  useEffect(() => {
    const cargarContexto = async () => {
      if (!token) {
        setPerfil(null);
        setCuadrilla(null);
        setLoading(false);
        return;
      }

      if (tokenExpirado(token)) {
        console.warn("Token expirado detectado localmente. Finalizando sesión.");
        logout();
        return;
      }

      setLoading(true);

      try {
        // Carga base del usuario autenticado
        const dataPerfil = await meApi();
        setPerfil(dataPerfil);

        // Carga del contexto de cuadrilla para control de vistas
        // Si el usuario no tiene cuadrilla, el backend retorna tieneCuadrilla=false.
        const dataCuadrilla = await cuadrillaMeApi();
        setCuadrilla(dataCuadrilla);
      } catch (error) {
        const status = error?.response?.status;

        if (status === 401) {
          console.warn("Backend rechazó token. Cerrando sesión.");
          logout();
        } else {
          console.error("Error cargando contexto de sesión:", error);
          setPerfil(null);
          setCuadrilla(null);
        }
      } finally {
        setLoading(false);
      }
    };

    cargarContexto();
  }, [token]);

  // ========================================================
  // MONITOREO AUTOMÁTICO DE EXPIRACIÓN
  // ========================================================
  useEffect(() => {
    if (!token) return;

    const interval = setInterval(() => {
      if (tokenExpirado(token)) {
        console.warn("Token expirado durante la sesión activa.");
        logout();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [token]);

  // ========================================================
  // LOGIN
  // ========================================================
  const login = (tokenRecibido) => {
    if (!tokenRecibido) {
      console.warn("Intento de login sin token válido.");
      return;
    }

    localStorage.setItem("token", tokenRecibido);
    setToken(tokenRecibido);
  };

  // ========================================================
  // FLAGS ÚTILES PARA UI (opcionales pero recomendados)
  // ========================================================
  const isLider = perfil?.empresaId === 1;
  const puedeAsistencia = !isLider && !!cuadrilla?.tieneCuadrilla;

  // ========================================================
  // MEMOIZACIÓN DEL VALUE
  // ========================================================
  const value = useMemo(
    () => ({
      token,
      perfil,
      cuadrilla,
      loading,
      isLider,
      puedeAsistencia,
      login,
      logout,
    }),
    [token, perfil, cuadrilla, loading, isLider, puedeAsistencia]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
}
