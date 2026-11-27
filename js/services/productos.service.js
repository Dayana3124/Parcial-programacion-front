// Todos los fetch del recurso productos: los 6 endpoints del CRUD
import { peticion } from "./api.js";

// GET /productos?categoria=&buscar=&max=   (libre)
export function listarProductos(filtros = {}) {
  const params = new URLSearchParams();
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== null && valor !== "") params.set(clave, valor);
  }
  const query = params.toString();
  return peticion("/productos" + (query ? `?${query}` : ""));
}

// GET /productos/:id   (libre)
export function obtenerProducto(id) {
  return peticion(`/productos/${id}`);
}

// POST /productos   (token)
export function crearProducto(producto) {
  return peticion("/productos", { metodo: "POST", body: producto, conToken: true });
}

// PUT /productos/:id   (token) -> reemplaza todo el producto
export function actualizarProducto(id, producto) {
  return peticion(`/productos/${id}`, { metodo: "PUT", body: producto, conToken: true });
}

// PATCH /productos/:id   (token) -> cambia solo lo enviado, ej. { stock: 10 }
export function cambiarProducto(id, cambios) {
  return peticion(`/productos/${id}`, { metodo: "PATCH", body: cambios, conToken: true });
}

// DELETE /productos/:id   (token + admin) -> 204
export function eliminarProducto(id) {
  return peticion(`/productos/${id}`, { metodo: "DELETE", conToken: true });
}
