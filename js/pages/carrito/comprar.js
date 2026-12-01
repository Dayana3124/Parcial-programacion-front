// Carrito · 3) Comprar (POST /pedidos)

// Muestra cada error de la API debajo de TODAS las líneas de ese producto
// (ej. "Solo quedan 2 unidades…" o "Escoge un tono…")
function mostrarErroresCarrito(errores = {}) {
  for (const [campo, mensaje] of Object.entries(errores)) {
    formCarrito.querySelectorAll(`[data-error="${campo}"]`).forEach(p => {
      p.textContent = mensaje;
      p.closest(".campo")?.classList.add("con-error");
    });
  }
}

// El carrito como lo pide la API: [ { producto_id, cantidad, tono? } ]
function itemsDelCarrito() {
  return [...carrito.values()].map(item => ({
    producto_id: item.producto.id,
    cantidad: item.cantidad,
    ...(item.tono ? { tono: item.tono } : {})
  }));
}

formCarrito.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(formCarrito);
  mostrarAviso(avisoCarrito, "");
  cargando(botonComprar, true, "Comprando…");

  try {
    const pedido = await crearPedido(itemsDelCarrito());
    carrito.clear();
    actualizarBurbuja();
    modalCarrito.close();
    mostrarToast(`¡Gracias por tu compra! Pedido #${pedido.id} por ${pesos.format(pedido.total)}`);
    await cargarProductos(); // el stock bajó
  } catch (error) {
    if (manejarError(error)) return;
    mostrarErroresCarrito(error.errores);   // 400: debajo de cada producto
    mostrarAviso(avisoCarrito, error.message);
  } finally {
    cargando(botonComprar, false);
    botonComprar.disabled = carrito.size === 0;
  }
});
