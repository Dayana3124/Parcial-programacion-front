// app.html: la tienda. Este archivo solo ARRANCA la página.
// - Cliente: ve el catálogo, escoge tono, agrega al carrito y compra.
// - Administrador: agrega, edita y borra productos, cambia el stock y ve las ventas.
//
// El resto del código está repartido por tarea en js/pages/app/:
//   estado.js      usuario, productos en pantalla y formato de precios
//   avisos.js      toast y errores 401 / 403
//   vista.js       barra de arriba y botones según el rol
//   categorias.js  filtro y chips de categorías
//   tarjeta.js     la tarjeta de cada producto
//   lista.js       listar, buscar y filtrar productos
//   formulario.js  crear y editar (admin)
//   acciones.js    botones de cada tarjeta (carrito, editar, stock, borrar)
// y el carrito / compras en js/pages/carrito/:
//   estado.js  qué hay en el carrito y agregar
//   ver.js     ver el carrito, cambiar cantidades y quitar
//   comprar.js comprar (POST /pedidos)
//   pedidos.js mis compras / ventas (GET /pedidos)
//
// El rol se pide a la API (GET /auth/perfil); la API también lo revisa en cada petición.

async function iniciar() {
  try {
    // Nombre y rol actuales del usuario, desde la base de datos
    usuario = await obtenerPerfil();
  } catch (error) {
    if (!manejarError(error)) mostrarAviso(mensajeLista, error.message);
    return;
  }
  prepararVista();

  try {
    await cargarCategorias();
  } catch (error) {
    mostrarAviso(mensajeLista, error.message);
  }
  await cargarProductos();
}

iniciar();
