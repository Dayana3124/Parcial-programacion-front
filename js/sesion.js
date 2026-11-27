// Guarda y borra la sesión.
// localStorage SOLO se usa para el token (y los datos básicos del usuario).
// Los productos siempre vienen de la API con fetch.

const CLAVE_TOKEN = "token";
const CLAVE_USUARIO = "usuario";

export function guardarSesion(token, usuario) {
  localStorage.setItem(CLAVE_TOKEN, token);
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

export function obtenerToken() {
  return localStorage.getItem(CLAVE_TOKEN);
}

export function obtenerUsuario() {
  const texto = localStorage.getItem(CLAVE_USUARIO);
  return texto ? JSON.parse(texto) : null;
}

// Para actualizar nombre/rol con lo que diga la API (GET /auth/perfil)
export function actualizarUsuario(usuario) {
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

export function cerrarSesion(mensaje) {
  localStorage.removeItem(CLAVE_TOKEN);
  localStorage.removeItem(CLAVE_USUARIO);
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

export function haySesion() {
  const token = obtenerToken();
  return Boolean(token) && !tokenVencido(token);
}
