// Fetch del recurso categorías (para el filtro y el <select> del formulario)
import { peticion } from "./api.js";

// GET /categorias   (libre)
export function listarCategorias() {
  return peticion("/categorias");
}
