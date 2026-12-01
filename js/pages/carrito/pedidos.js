// Carrito · 4) Mis compras (cliente) / Ventas (admin)  (GET /pedidos)

const modalPedidos = document.querySelector("#modal-pedidos");
const listaPedidos = document.querySelector("#lista-pedidos");
const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short" });

// La tarjeta de un pedido
function tarjetaPedido(p) {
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

  for (const item of p.items) {
    const li = document.createElement("li");
    const tono = item.tono ? ` (tono ${item.tono})` : "";
    li.textContent = `${item.cantidad} × ${item.nombre}${tono} — ${pesos.format(item.precio_unitario * item.cantidad)}`;
    tarjeta.querySelector(".pedido__items").append(li);
  }
  return tarjeta;
}

// Texto simple dentro de la ventana (cargando, vacío o error)
function mensajePedidos(texto, clase) {
  const p = document.createElement("p");
  p.className = clase;
  p.textContent = texto;
  listaPedidos.replaceChildren(p);
}

async function abrirPedidos() {
  document.querySelector("#pedidos-titulo").textContent = esAdmin() ? "Ventas de la tienda" : "Mis compras";
  mensajePedidos("Cargando…", "texto-suave");
  modalPedidos.showModal();

  try {
    const pedidos = await listarPedidos();
    if (pedidos.length === 0) {
      return mensajePedidos(esAdmin() ? "Todavía no hay ventas." : "Todavía no has comprado nada.", "vacio");
    }
    listaPedidos.replaceChildren(...pedidos.map(tarjetaPedido));
  } catch (error) {
    if (!manejarError(error)) mensajePedidos(error.message, "aviso");
  }
}

document.querySelector("#boton-pedidos").addEventListener("click", abrirPedidos);
modalPedidos.querySelectorAll("[data-cerrar]").forEach(b => b.addEventListener("click", () => modalPedidos.close()));
