// app.html · 2) Mensajes al usuario
// El "toast" (mensaje que aparece abajo unos segundos) y los errores comunes
// de las rutas protegidas (401 = sesión vencida, 403 = no tiene permiso).

const toast = document.querySelector("#toast");

function mostrarToast(texto, tipo = "ok") {
  toast.textContent = texto;
  toast.classList.toggle("toast--error", tipo === "error");
  toast.hidden = false;
  clearTimeout(mostrarToast.timer);
  mostrarToast.timer = setTimeout(() => (toast.hidden = true), 3500);
}

// Devuelve true si ya se encargó del error
function manejarError(error) {
  if (error.status === 401) {
    cerrarSesion("Tu sesión venció. Inicia sesión otra vez.");
    return true;
  }
  if (error.status === 403) {
    mostrarToast(error.message, "error");
    return true;
  }
  return false;
}
