// index.html: iniciar sesión y crear cuenta
import { registrar, iniciarSesion } from "../services/auth.service.js";
import { guardarSesion, haySesion } from "../sesion.js";
import {
  limpiarErrores, mostrarErrores, mostrarAviso, leerFormulario, cargando
} from "./formularios.js";

// Si ya hay sesión, ir directo a los productos
if (haySesion()) window.location.href = "app.html";

const formLogin = document.querySelector("#form-login");
const formRegistro = document.querySelector("#form-registro");
const aviso = document.querySelector("#mensaje-general");
const pestanas = document.querySelectorAll(".pestana");

// Mensaje que dejó otra página (ej. "Tu sesión venció")
const mensajePendiente = sessionStorage.getItem("mensaje");
if (mensajePendiente) {
  mostrarAviso(aviso, mensajePendiente);
  sessionStorage.removeItem("mensaje");
}

// ---------- Pestañas ----------
function mostrarPestana(nombre) {
  pestanas.forEach(p => p.classList.toggle("activa", p.dataset.pestana === nombre));
  formLogin.hidden = nombre !== "login";
  formRegistro.hidden = nombre !== "registro";
  mostrarAviso(aviso, "");
  limpiarErrores(formLogin);
  limpiarErrores(formRegistro);
}

pestanas.forEach(p => p.addEventListener("click", () => mostrarPestana(p.dataset.pestana)));

// ---------- Iniciar sesión ----------
formLogin.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(formLogin);
  mostrarAviso(aviso, "");
  const boton = formLogin.querySelector("button[type=submit]");
  cargando(boton, true, "Entrando…");

  try {
    const { token, usuario } = await iniciarSesion(leerFormulario(formLogin));
    guardarSesion(token, usuario);
    window.location.href = "app.html";
  } catch (error) {
    // 400 -> errores por campo ; 401 -> email o clave incorrectos
    if (!mostrarErrores(formLogin, error.errores)) mostrarAviso(aviso, error.message);
  } finally {
    cargando(boton, false);
  }
});

// ---------- Crear cuenta ----------
formRegistro.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(formRegistro);
  mostrarAviso(aviso, "");
  const boton = formRegistro.querySelector("button[type=submit]");
  cargando(boton, true, "Creando cuenta…");

  const datos = leerFormulario(formRegistro);
  try {
    await registrar(datos);
    // Registro listo (201): iniciar sesión de una vez con los mismos datos
    const { token, usuario } = await iniciarSesion({ email: datos.email, password: datos.password });
    guardarSesion(token, usuario);
    window.location.href = "app.html";
  } catch (error) {
    // 400 -> errores por campo ; 409 -> email repetido (también viene por campo)
    if (!mostrarErrores(formRegistro, error.errores)) mostrarAviso(aviso, error.message);
  } finally {
    cargando(boton, false);
  }
});
