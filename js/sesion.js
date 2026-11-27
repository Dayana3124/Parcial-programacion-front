// Guarda y borra la sesión.
// localStorage SOLO se usa para guardar el token.
// El nombre y el rol del usuario se piden a la API (GET /auth/perfil)
// y los productos siempre vienen de la API con fetch.

const CLAVE_TOKEN = "token";

function guardarToken(token) {
  localStorage.setItem(CLAVE_TOKEN, token);
}

function obtenerToken() {
  return localStorage.getItem(CLAVE_TOKEN);
}

function cerrarSesion(mensaje) {
  localStorage.removeItem(CLAVE_TOKEN);
  // El mensaje se muestra en la pantalla de login (ej. "Tu sesión venció")
  if (mensaje) sessionStorage.setItem("mensaje", mensaje);
  window.location.href = "index.html";
}

// El token es  cabecera.datos.firma  -> los datos (payload) traen "exp"
function tokenVencido(token) {
  try {
    const datos = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return datos.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

function haySesion() {
  const token = obtenerToken();
  return Boolean(token) && !tokenVencido(token);
}
