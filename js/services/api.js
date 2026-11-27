// Función común para hablar con la API. La usan todos los services.
// - Arma la URL con API_URL
// - Manda el body como JSON
// - Si la ruta es protegida, pone el token en el encabezado Authorization
// - Si la API responde con error, lanza un ErrorApi con el status y los errores por campo
import { API_URL } from "../config.js";
import { obtenerToken } from "../sesion.js";

export class ErrorApi extends Error {
  constructor(status, datos) {
    super(datos?.error ?? "Ocurrió un error");
    this.status = status;
    this.errores = datos?.errores ?? {}; // { campo: "mensaje" }
  }
}

export async function peticion(ruta, { metodo = "GET", body, conToken = false } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (conToken) headers["Authorization"] = `Bearer ${obtenerToken()}`;

  let respuesta;
  try {
    respuesta = await fetch(API_URL + ruta, {
      method: metodo,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    // fetch solo falla así cuando no hay conexión (API apagada, CORS, etc.)
    throw new ErrorApi(0, { error: "No se pudo conectar con la API. ¿Está encendida?" });
  }

  // 204 No Content: no hay body que leer
  if (respuesta.status === 204) return null;

  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) throw new ErrorApi(respuesta.status, datos);
  return datos;
}
