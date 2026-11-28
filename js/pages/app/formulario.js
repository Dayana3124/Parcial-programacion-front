// app.html · 7) Admin: formulario para crear (POST) y editar (PUT) un producto

const modal = document.querySelector("#modal-producto");
const form = document.querySelector("#form-producto");
const modalTitulo = document.querySelector("#modal-titulo");
const avisoForm = document.querySelector("#mensaje-formulario");
const botonGuardar = document.querySelector("#boton-guardar");

let editandoId = null; // null = creando (POST) ; número = editando (PUT)

function abrirFormulario(producto = null) {
  editandoId = producto?.id ?? null;
  form.reset();
  limpiarErrores(form);
  mostrarAviso(avisoForm, "");
  modalTitulo.textContent = producto ? "Editar producto" : "Nuevo producto";
  botonGuardar.textContent = producto ? "Guardar cambios" : "Crear producto";

  if (producto) {
    for (const campo of ["nombre", "referencia", "categoria_id", "precio",
      "precio_mayorista", "precio_distribuidor", "stock", "imagen"]) {
      form.elements[campo].value = producto[campo] ?? "";
    }
    form.elements.tonos.value = (producto.tonos ?? []).join(", ");
  }
  modal.showModal();
  form.elements.nombre.focus();
}

document.querySelector("#boton-nuevo").addEventListener("click", () => abrirFormulario());
modal.querySelectorAll("[data-cerrar]").forEach(b => b.addEventListener("click", () => modal.close()));

// Lee el formulario y lo deja listo para la API
function datosDelFormulario() {
  const datos = leerFormulario(form);
  // Los inputs numéricos llegan como texto: se mandan como número (o vacío si no se llenaron)
  for (const campo of ["categoria_id", "precio", "precio_mayorista", "precio_distribuidor", "stock"]) {
    datos[campo] = datos[campo] === "" ? null : Number(datos[campo]);
  }
  // "01, 02 Rosado, 03"  ->  ["01", "02 Rosado", "03"]
  datos.tonos = datos.tonos.split(",").map(t => t.trim()).filter(Boolean);
  return datos;
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(form);
  mostrarAviso(avisoForm, "");

  const datos = datosDelFormulario();
  cargando(botonGuardar, true, "Guardando…");
  try {
    if (editandoId) {
      await actualizarProducto(editandoId, datos);   // PUT
      mostrarToast("Producto actualizado");
    } else {
      await crearProducto(datos);                    // POST
      mostrarToast("Producto creado");
    }
    modal.close();
    await cargarProductos();
  } catch (error) {
    if (error.status === 401 || error.status === 403) return manejarError(error);
    // 400 -> cada mensaje debajo de su campo
    if (!mostrarErrores(form, error.errores)) mostrarAviso(avisoForm, error.message);
  } finally {
    cargando(botonGuardar, false);
  }
});
