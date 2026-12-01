// Carrito · 1) Qué hay en el carrito y cómo se agrega
// El carrito vive solo en memoria (una variable): localStorage es únicamente para el token.
// Una línea por producto + tono: el mismo labial en dos tonos son dos líneas.

const carrito = new Map(); // "id|tono" -> { producto, tono, cantidad }
const burbujaCarrito = document.querySelector("#carrito-cantidad");

function claveCarrito(id, tono) {
  return `${id}|${tono ?? ""}`;
}

// El stock es por producto: se suman todas las líneas (todos los tonos) de ese producto
function unidadesDelProducto(id) {
  let total = 0;
  carrito.forEach(item => { if (item.producto.id === id) total += item.cantidad; });
  return total;
}

// El numerito del botón "Carrito"
function actualizarBurbuja() {
  let unidades = 0;
  carrito.forEach(item => (unidades += item.cantidad));
  burbujaCarrito.textContent = unidades;
}

// Lo llama acciones.js cuando el cliente toca "Agregar al carrito"
function agregarAlCarrito(producto, tono = null) {
  if (!producto) return;
  if (unidadesDelProducto(producto.id) >= producto.stock) {
    return mostrarToast(`Solo hay ${producto.stock} unidades de ${producto.nombre}`, "error");
  }
  const clave = claveCarrito(producto.id, tono);
  const actual = carrito.get(clave)?.cantidad ?? 0;
  carrito.set(clave, { producto, tono, cantidad: actual + 1 });
  actualizarBurbuja();
  mostrarToast(`Agregaste ${producto.nombre}${tono ? ` (tono ${tono})` : ""} al carrito`);
}
