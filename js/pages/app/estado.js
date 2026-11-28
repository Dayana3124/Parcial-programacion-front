// app.html · 1) Estado compartido de la tienda
// Lo que usan varios archivos de esta carpeta: el usuario, los productos en pantalla,
// los elementos principales de la página y el formato de precios.

// Sin sesión no se entra a esta página
if (!haySesion()) cerrarSesion("Inicia sesión para ver los productos.");

// Elementos que se usan en varios archivos
const lista = document.querySelector("#lista-productos");
const contador = document.querySelector("#contador");
const mensajeLista = document.querySelector("#mensaje-lista");

let usuario = null;                   // { id, nombre, email, rol } que devuelve la API
const productosVisibles = new Map();  // id -> producto, de la última lista
const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

function esAdmin() {
  return usuario?.rol === "admin";
}

// "1 producto" / "5 productos"
function mostrarContador(total) {
  contador.textContent = `${total} producto${total === 1 ? "" : "s"}`;
}
