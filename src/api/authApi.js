// src/api/authApi.js
// ==========================================================
// API: AUTENTICACIÓN
// ----------------------------------------------------------
// Se incluyen:
// - Login
// - Logout (opcional según backend)
// - Datos del usuario autenticado
// Todas las funciones usan http wrappers, excepto casos donde
// se requiere un manejo de errores personalizado (login).
// ==========================================================

import { httpGet, httpPost } from "./http";

// ==========================================================
// AUTENTICAR USUARIO
// ----------------------------------------------------------
// Se hace try/catch para entregar un mensaje controlado.
// El backend deberá retornar un token válido en producción.
// ==========================================================
export async function loginApi(usuario, contrasenia) {
  try {
    const payload = { usuario, contrasenia };
    return await httpPost("/auth/login", payload);
  } catch (error) {
    // Se entrega mensaje uniforme sin exponer detalles internos
    throw new Error("Credenciales inválidas");
  }
}

// ==========================================================
// LOGOUT
// ----------------------------------------------------------
// Solo se ejecuta si tu backend lo soporta.
// Si no, puede omitirse o comentarse.
// ==========================================================
export function logoutApi() {
  return httpPost("/auth/logout");
}

// ==========================================================
// OBTENER PERFIL DEL USUARIO AUTENTICADO
// ----------------------------------------------------------
// Este endpoint no requiere parámetros y devuelve los datos
// del usuario según el token enviado en el header.
// ==========================================================
export function meApi() {
  return httpGet("/auth/me");
}
