// Fetch del recurso categorías (para el filtro y el <select> del formulario)

// GET /categorias   (libre)
function listarCategorias() {
  return peticion("/categorias");
}
