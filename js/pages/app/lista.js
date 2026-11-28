// app.html · 6) Listar productos (GET /productos) con buscador y filtro

const buscar = document.querySelector("#filtro-buscar");

let peticionActual = 0;
async function cargarProductos() {
  marcarChip();
  const numero = ++peticionActual; // si llega una respuesta vieja, se ignora
  mostrarAviso(mensajeLista, "");
  try {
    const productos = await listarProductos({
      buscar: buscar.value.trim(),
      categoria: filtroCategoria.value
    });
    if (numero !== peticionActual) return;

    productosVisibles.clear();
    productos.forEach(p => productosVisibles.set(p.id, p));
    lista.replaceChildren(...productos.map(tarjetaProducto));
    if (productos.length === 0) {
      lista.innerHTML = `<p class="vacio">No hay productos con esos filtros.</p>`;
    }
    mostrarContador(productos.length);
  } catch (error) {
    mostrarAviso(mensajeLista, error.message);
    contador.textContent = "";
  }
}

// Busca mientras se escribe (espera 300 ms para no pedir en cada letra)
let esperaBusqueda;
buscar.addEventListener("input", () => {
  clearTimeout(esperaBusqueda);
  esperaBusqueda = setTimeout(cargarProductos, 300);
});
filtroCategoria.addEventListener("change", cargarProductos);
