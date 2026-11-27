// Todos los fetch del recurso pedidos (comprar)

// POST /pedidos   (token) -> 201 con el pedido
// items = [ { producto_id: 5, cantidad: 2 }, ... ]
function crearPedido(items) {
  return peticion("/pedidos", { metodo: "POST", body: { items }, conToken: true });
}

// GET /pedidos   (token) -> usuario: sus compras ; admin: todas las ventas
function listarPedidos() {
  return peticion("/pedidos", { conToken: true });
}
