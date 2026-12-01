// Carrito · 2) Ver el carrito: una fila por línea, cambiar cantidades y quitar

const modalCarrito = document.querySelector("#modal-carrito");
const formCarrito = document.querySelector("#form-carrito");
const listaCarrito = document.querySelector("#lista-carrito");
const totalCarrito = document.querySelector("#carrito-total");
const avisoCarrito = document.querySelector("#mensaje-carrito");
const botonComprar = document.querySelector("#boton-comprar");

// Una fila del carrito (el <p class="error-campo"> es para los errores de la API)
function filaCarrito({ producto, tono, cantidad }, clave) {
  const fila = document.createElement("div");
  fila.className = "carrito__item campo";
  fila.dataset.clave = clave;
  fila.innerHTML = `
    <img alt="">
    <div>
      <p class="carrito__nombre"></p>
      <p class="texto-suave carrito__precio"></p>
    </div>
    <div class="stock-botones">
      <button type="button" data-cambio="-1" aria-label="Quitar uno">−</button>
      <input type="number" readonly aria-label="Cantidad">
      <button type="button" data-cambio="1" aria-label="Agregar uno">+</button>
    </div>
    <p class="carrito__subtotal"></p>
    <button type="button" class="boton-icono" data-quitar aria-label="Quitar del carrito">🗑</button>
    <p class="error-campo" data-error="producto_${producto.id}"></p>`;
  const img = fila.querySelector("img");
  img.src = producto.imagen || "img/sin-imagen.svg";
  img.onerror = () => { img.onerror = null; img.src = "img/sin-imagen.svg"; };
  fila.querySelector(".carrito__nombre").textContent = producto.nombre;
  fila.querySelector(".carrito__precio").textContent =
    (tono ? `Tono: ${tono} · ` : "") + `${pesos.format(producto.precio)} c/u`;
  fila.querySelector("input").value = cantidad;
  fila.querySelector(".carrito__subtotal").textContent = pesos.format(producto.precio * cantidad);
  fila.querySelector('[data-cambio="1"]').disabled = unidadesDelProducto(producto.id) >= producto.stock;
  return fila;
}

function pintarCarrito() {
  limpiarErrores(formCarrito);
  mostrarAviso(avisoCarrito, "");
  listaCarrito.replaceChildren(...[...carrito].map(([clave, item]) => filaCarrito(item, clave)));
  if (carrito.size === 0) {
    listaCarrito.innerHTML = `<p class="vacio">Tu carrito está vacío. Agrega productos del catálogo.</p>`;
  }
  let total = 0;
  carrito.forEach(item => (total += item.producto.precio * item.cantidad));
  totalCarrito.textContent = pesos.format(total);
  botonComprar.disabled = carrito.size === 0;
}

document.querySelector("#boton-carrito").addEventListener("click", () => {
  pintarCarrito();
  modalCarrito.showModal();
});
modalCarrito.querySelectorAll("[data-cerrar]").forEach(b => b.addEventListener("click", () => modalCarrito.close()));

// Botones − / + y 🗑 de cada fila
listaCarrito.addEventListener("click", (e) => {
  const fila = e.target.closest(".carrito__item");
  const boton = e.target.closest("[data-cambio], [data-quitar]");
  if (!fila || !boton) return;
  const clave = fila.dataset.clave;
  const item = carrito.get(clave);
  const cambio = Number(boton.dataset.cambio ?? 0);

  if ("quitar" in boton.dataset || item.cantidad + cambio <= 0) {
    carrito.delete(clave);
  } else if (cambio < 0 || unidadesDelProducto(item.producto.id) < item.producto.stock) {
    item.cantidad += cambio;
  }
  actualizarBurbuja();
  pintarCarrito();
});
