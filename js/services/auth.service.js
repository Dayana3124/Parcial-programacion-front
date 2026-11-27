// Todos los fetch del login y el registro
import { peticion } from "./api.js";

// POST /auth/registro  -> 201 { id, nombre, email, rol }
export function registrar(datos) {
  return peticion("/auth/registro", { metodo: "POST", body: datos });
}

// POST /auth/login  -> 200 { token, usuario }
export function iniciarSesion(datos) {
  return peticion("/auth/login", { metodo: "POST", body: datos });
}

// GET /auth/perfil  -> 200 { id, nombre, email, rol }  (rol actual de la BD)
export function obtenerPerfil() {
  return peticion("/auth/perfil", { conToken: true });
}
