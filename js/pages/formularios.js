// Ayudas de DOM para los formularios (las usan login.page.js y app.page.js)

// Borra todos los mensajes de error del formulario
export function limpiarErrores(form) {
  form.querySelectorAll(".error-campo").forEach(p => (p.textContent = ""));
  form.querySelectorAll(".campo.con-error").forEach(c => c.classList.remove("con-error"));
}

// Pone cada mensaje de la API debajo de su campo.
// errores = { email: "Ese email ya está registrado", password: "..." }
// Devuelve true si pudo mostrar al menos uno.
export function mostrarErrores(form, errores = {}) {
  let alguno = false;
  for (const [campo, mensaje] of Object.entries(errores)) {
    const p = form.querySelector(`[data-error="${campo}"]`);
    if (!p) continue;
    p.textContent = mensaje;
    p.closest(".campo")?.classList.add("con-error");
    alguno = true;
  }
  // Lleva el cursor al primer campo con error
  form.querySelector(".campo.con-error input, .campo.con-error select")?.focus();
  return alguno;
}

// Mensaje general arriba del formulario (o lo esconde si no hay texto)
export function mostrarAviso(elemento, texto, tipo = "error") {
  elemento.textContent = texto ?? "";
  elemento.hidden = !texto;
  elemento.classList.toggle("aviso--ok", tipo === "ok");
}

// Lee los campos del formulario como objeto { nombre: "...", ... }
export function leerFormulario(form) {
  return Object.fromEntries(new FormData(form).entries());
}

// Desactiva el botón mientras se espera la respuesta (evita doble envío)
export function cargando(boton, activo, texto) {
  if (activo) {
    boton.dataset.texto = boton.textContent;
    boton.textContent = texto ?? "Enviando…";
  } else {
    boton.textContent = boton.dataset.texto ?? boton.textContent;
  }
  boton.disabled = activo;
}
