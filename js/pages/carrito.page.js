// Carrito de compras (usuario) y lista de pedidos (usuario: sus compras ; admin: ventas).
// El carrito vive solo en memoria (una variable): localStorage es únicamente para el token.
// Usa funciones de js/pages/app/: mostrarToast y manejarError (avisos.js),
// esAdmin y pesos (estado.js) y cargarProductos (lista.js).

// Una línea por producto + tono: el mismo labial en dos tonos son dos líneas.
const carrito = new Map(); // "id|tono" -> { producto, tono, cantidad }

const modalCarrito = document.querySelector("#modal-carrito");
const formCarrito = document.querySelector("#form-carrito");
const listaCarrito = document.querySelector("#lista-carrito");
const totalCarrito = document.querySelector("#carrito-total");
const avisoCarrito = document.querySelector("#mensaje-carrito");
const botonComprar = document.querySelector("#boton-comprar");
const burbujaCarrito = document.querySelector("#carrito-cantidad");

const modalPedidos = document.querySelector("#modal-pedidos");
const listaPedidos = document.querySelector("#lista-pedidos");

function claveCarrito(id, tono) {
  return `${id}|${tono ?? ""}`;
}

// El stock es por producto: se suman todas las líneas (todos los tonos) de ese producto
function unidadesDelProducto(id) {
  let total = 0;
  carrito.forEach(item => { if (item.producto.id === id) total += item.cantidad; });
  return total;
}

// ---------- Agregar ----------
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

function actualizarBurbuja() {
  let unidades = 0;
  carrito.forEach(item => (unidades += item.cantidad));
  burbujaCarrito.textContent = unidades;
}

// ---------- Ver el carrito ----------
function pintarCarrito() {
  listaCarrito.innerHTML = "";
  limpiarErrores(formCarrito);
  mostrarAviso(avisoCarrito, "");

  if (carrito.size === 0) {
    listaCarrito.innerHTML = `<p class="vacio">Tu carrito está vacío. Agrega productos del catálogo.</p>`;
  }

  let total = 0;
  carrito.forEach(({ producto, tono, cantidad }, clave) => {
    total += producto.precio * cantidad;

    const fila = document.createElement("div");
    fila.className = "carrito__item campo";
    fila.dataset.clave = clave;
    fila.innerHTML = `
      <img alt="">
      <div class="carrito__info">
        <p class="carrito__nombre"></p>
        <p class="texto-suave carrito__precio"></p>
      </div>
      <div class="stock-botones">
        <button type="button" data-cambio="-1" aria-label="Quitar uno">−</button>
        <input type="number" min="1" readonly aria-label="Cantidad">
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
    listaCarrito.append(fila);
  });

  totalCarrito.textContent = pesos.format(total);
  botonComprar.disabled = carrito.size === 0;
}

document.querySelector("#boton-carrito").addEventListener("click", () => {
  pintarCarrito();
  modalCarrito.showModal();
});
modalCarrito.querySelectorAll("[data-cerrar]").forEach(b => b.addEventListener("click", () => modalCarrito.close()));

// Cambiar cantidades o quitar
listaCarrito.addEventListener("click", (e) => {
  const fila = e.target.closest(".carrito__item");
  if (!fila) return;
  const clave = fila.dataset.clave;
  const item = carrito.get(clave);

  if (e.target.closest("[data-quitar]")) {
    carrito.delete(clave);
  } else if (e.target.closest("[data-cambio]")) {
    const cambio = Number(e.target.closest("[data-cambio]").dataset.cambio);
    const nueva = item.cantidad + cambio;
    if (nueva <= 0) carrito.delete(clave);
    else if (cambio < 0 || unidadesDelProducto(item.producto.id) < item.producto.stock) item.cantidad = nueva;
  } else {
    return;
  }
  actualizarBurbuja();
  pintarCarrito();
});

// Muestra cada error de la API debajo de TODAS las líneas de ese producto
function mostrarErroresCarrito(errores = {}) {
  let alguno = false;
  for (const [campo, mensaje] of Object.entries(errores)) {
    formCarrito.querySelectorAll(`[data-error="${campo}"]`).forEach(p => {
      p.textContent = mensaje;
      p.closest(".campo")?.classList.add("con-error");
      alguno = true;
    });
  }
  return alguno;
}

// ---------- Comprar (POST /pedidos) ----------
formCarrito.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(formCarrito);
  mostrarAviso(avisoCarrito, "");

  const items = [...carrito.values()].map(item => ({
    producto_id: item.producto.id,
    cantidad: item.cantidad,
    ...(item.tono ? { tono: item.tono } : {})
  }));
  cargando(botonComprar, true, "Comprando…");
  try {
    const pedido = await crearPedido(items);
    carrito.clear();
    actualizarBurbuja();
    modalCarrito.close();
    mostrarToast(`¡Gracias por tu compra! Pedido #${pedido.id} por ${pesos.format(pedido.total)}`);
    await cargarProductos(); // el stock bajó
  } catch (error) {
    if (manejarError(error)) return;
    // 400: "Solo quedan 2 unidades…" o "Escoge un tono…" debajo de cada producto
    mostrarErroresCarrito(error.errores);
    mostrarAviso(avisoCarrito, error.message);
  } finally {
    cargando(botonComprar, false);
    botonComprar.disabled = carrito.size === 0;
  }
});

// ---------- Mis compras / Ventas (GET /pedidos) ----------
const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short" });

async function abrirPedidos() {
  document.querySelector("#pedidos-titulo").textContent = esAdmin() ? "Ventas de la tienda" : "Mis compras";
  listaPedidos.innerHTML = `<p class="texto-suave">Cargando…</p>`;
  modalPedidos.showModal();

  try {
    const pedidos = await listarPedidos();
    listaPedidos.innerHTML = "";
    if (pedidos.length === 0) {
      listaPedidos.innerHTML = `<p class="vacio">${esAdmin() ? "Todavía no hay ventas." : "Todavía no has comprado nada."}</p>`;
      return;
    }
    for (const p of pedidos) {
      const tarjeta = document.createElement("article");
      tarjeta.className = "pedido";
      tarjeta.innerHTML = `
        <header class="pedido__cabecera">
          <strong class="pedido__numero"></strong>
          <span class="texto-suave pedido__fecha"></span>
          <strong class="pedido__total"></strong>
        </header>
        <p class="texto-suave pedido__cliente"></p>
        <ul class="pedido__items"></ul>`;
      tarjeta.querySelector(".pedido__numero").textContent = `Pedido #${p.id}`;
      tarjeta.querySelector(".pedido__fecha").textContent = fecha.format(new Date(p.creado_en));
      tarjeta.querySelector(".pedido__total").textContent = pesos.format(p.total);
      const cliente = tarjeta.querySelector(".pedido__cliente");
      if (esAdmin()) cliente.textContent = `Cliente: ${p.cliente} (${p.email})`;
      else cliente.remove();
      const ul = tarjeta.querySelector(".pedido__items");
      for (const item of p.items) {
        const li = document.createElement("li");
        li.textContent = `${item.cantidad} × ${item.nombre}${item.tono ? ` (tono ${item.tono})` : ""} — ${pesos.format(item.precio_unitario * item.cantidad)}`;
        ul.append(li);
      }
      listaPedidos.append(tarjeta);
    }
  } catch (error) {
    if (manejarError(error)) return;
    listaPedidos.innerHTML = "";
    const aviso = document.createElement("p");
    aviso.className = "aviso";
    aviso.textContent = error.message;
    listaPedidos.append(aviso);
  }
}

document.querySelector("#boton-pedidos").addEventListener("click", abrirPedidos);
modalPedidos.querySelectorAll("[data-cerrar]").forEach(b => b.addEventListener("click", () => modalPedidos.close()));
