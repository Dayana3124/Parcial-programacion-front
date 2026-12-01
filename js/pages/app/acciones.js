// app.html · 8) Botones de cada tarjeta
// Un solo "click" en la lista decide qué hacer según el botón (data-accion):
//   carrito  -> cliente agrega al carrito (con el tono escogido)
//   editar   -> admin abre el formulario (GET /productos/:id)
//   sumar / restar -> admin cambia el stock (PATCH)
//   borrar   -> admin borra el producto (DELETE)

const modalBorrar = document.querySelector("#modal-borrar");

// Cliente: lee el tono de la tarjeta y lo agrega al carrito (carrito/estado.js)
function agregarDesdeTarjeta(tarjeta, id) {
  const producto = productosVisibles.get(id);
  const select = tarjeta.querySelector("[data-tono]");
  const errorTono = tarjeta.querySelector('[data-error="tono"]');
  let tono = null;
  if (producto.tonos.length === 1) tono = producto.tonos[0];
  if (select) {
    if (!select.value) {
      // Error debajo del campo de tono, como en los formularios
      errorTono.textContent = "Escoge un tono antes de agregarlo";
      select.closest(".campo").classList.add("con-error");
      select.focus();
      return;
    }
    tono = select.value;
    errorTono.textContent = "";
    select.closest(".campo").classList.remove("con-error");
  }
  agregarAlCarrito(producto, tono);
}

// Admin: PATCH /productos/:id con solo el stock
async function cambiarStock(tarjeta, id, boton, accion) {
  const actual = Number(tarjeta.querySelector(".stock-texto strong")?.textContent ?? 0);
  const nuevo = accion === "sumar" ? actual + 1 : actual - 1;
  boton.disabled = true;
  const producto = await cambiarProducto(id, { stock: nuevo });
  productosVisibles.set(id, producto);
  pintarStock(tarjeta, producto.stock);
  boton.disabled = false;
}

// Admin: pregunta y luego DELETE /productos/:id
function confirmarBorrado(tarjeta, id) {
  document.querySelector("#borrar-nombre").textContent =
    tarjeta.querySelector(".producto__nombre").textContent;
  modalBorrar.returnValue = "";
  modalBorrar.showModal();
  modalBorrar.addEventListener("close", async () => {
    if (modalBorrar.returnValue !== "si") return;
    try {
      await eliminarProducto(id);                // DELETE -> 204
      tarjeta.remove();
      productosVisibles.delete(id);
      mostrarToast("Producto borrado");
      mostrarContador(lista.querySelectorAll(".producto").length);
    } catch (error) {
      if (!manejarError(error)) mostrarToast(error.message, "error");
    }
  }, { once: true });
}

lista.addEventListener("click", async (e) => {
  const boton = e.target.closest("[data-accion]");
  if (!boton) return;
  const tarjeta = boton.closest(".producto");
  const id = Number(tarjeta.dataset.id);
  const accion = boton.dataset.accion;

  try {
    if (accion === "carrito") agregarDesdeTarjeta(tarjeta, id);
    if (accion === "editar") abrirFormulario(await obtenerProducto(id));
    if (accion === "sumar" || accion === "restar") await cambiarStock(tarjeta, id, boton, accion);
    if (accion === "borrar") confirmarBorrado(tarjeta, id);
  } catch (error) {
    boton.disabled = false;
    if (error.status === 400 && error.errores?.stock) return mostrarToast(error.errores.stock, "error");
    if (!manejarError(error)) mostrarToast(error.message, "error");
  }
});
