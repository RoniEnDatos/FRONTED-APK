// src/api/usuariosApi.js
import { httpGet } from "./http";

export function getUsuarios() {
  return httpGet("/usuarios");
}
