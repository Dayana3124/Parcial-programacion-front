// app.html · 3) La barra de arriba y los botones según el rol
// Admin: crear productos y ver ventas. Usuario (cliente): carrito y sus compras.

function prepararVista() {
  document.querySelector("#usuario-nombre").textContent = `Hola, ${usuario.nombre}`;
  document.querySelector("#usuario-rol").textContent = esAdmin() ? "Administrador" : "Cliente";
  document.querySelector("#titulo-pagina").textContent = esAdmin() ? "Administrar productos" : "Catálogo";

  document.querySelector("#boton-nuevo").hidden = !esAdmin();
  document.querySelector("#boton-carrito").hidden = esAdmin();
  const botonPedidos = document.querySelector("#boton-pedidos");
  botonPedidos.hidden = false;
  botonPedidos.textContent = esAdmin() ? "Ventas" : "Mis compras";
}

document.querySelector("#boton-salir").addEventListener("click", () => cerrarSesion());
