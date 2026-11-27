// app.html: la tienda.
// - Usuario: ve el catálogo, agrega al carrito y compra (ver carrito.page.js).
// - Administrador: agrega, edita y borra productos, cambia el stock y ve las ventas.
// El rol se pide a la API (GET /auth/perfil); la API también lo revisa en cada petición.

// Sin sesión no se entra a esta página
if (!haySesion()) cerrarSesion("Inicia sesión para ver los productos.");

// ---------- Elementos ----------
const lista = document.querySelector("#lista-productos");
const contador = document.querySelector("#contador");
const mensajeLista = document.querySelector("#mensaje-lista");
const buscar = document.querySelector("#filtro-buscar");
const filtroCategoria = document.querySelector("#filtro-categoria");
const chips = document.querySelector("#chips-categorias");

const modal = document.querySelector("#modal-producto");
const form = document.querySelector("#form-producto");
const modalTitulo = document.querySelector("#modal-titulo");
const avisoForm = document.querySelector("#mensaje-formulario");
const botonGuardar = document.querySelector("#boton-guardar");
const selectCategoria = document.querySelector("#p-categoria");

const modalBorrar = document.querySelector("#modal-borrar");
const toast = document.querySelector("#toast");

let usuario = null;          // { id, nombre, email, rol } que devuelve la API
let editandoId = null;       // null = creando (POST) ; número = editando (PUT)
const productosVisibles = new Map(); // id -> producto, de la última lista
const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

// ---------- Utilidades ----------
function mostrarToast(texto, tipo = "ok") {
  toast.textContent = texto;
  toast.classList.toggle("toast--error", tipo === "error");
  toast.hidden = false;
  clearTimeout(mostrarToast.timer);
  mostrarToast.timer = setTimeout(() => (toast.hidden = true), 3500);
}

// Errores comunes de las rutas protegidas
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

function esAdmin() {
  return usuario?.rol === "admin";
}

// ---------- Barra y botones según el rol ----------
function prepararVista() {
  document.querySelector("#usuario-nombre").textContent = `Hola, ${usuario.nombre}`;
  document.querySelector("#usuario-rol").textContent = esAdmin() ? "Administrador" : "Cliente";
  document.querySelector("#titulo-pagina").textContent = esAdmin() ? "Administrar productos" : "Catálogo";

  // Admin: crear productos y ver ventas. Usuario: carrito y sus compras.
  document.querySelector("#boton-nuevo").hidden = !esAdmin();
  document.querySelector("#boton-carrito").hidden = esAdmin();
  const botonPedidos = document.querySelector("#boton-pedidos");
  botonPedidos.hidden = false;
  botonPedidos.textContent = esAdmin() ? "Ventas" : "Mis compras";
}

document.querySelector("#boton-salir").addEventListener("click", () => cerrarSesion());

// ---------- Categorías (filtro, chips y select del formulario) ----------
async function cargarCategorias() {
  const categorias = await listarCategorias();
  for (const c of categorias) {
    filtroCategoria.append(new Option(`${c.nombre} (${c.total_productos})`, c.id));
    selectCategoria.append(new Option(c.nombre, c.id));
  }
  chips.innerHTML = "";
  const todas = [{ id: "", nombre: "Todas" }, ...categorias];
  for (const c of todas) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (c.id === "" ? " activo" : "");
    chip.textContent = c.nombre;
    chip.dataset.id = c.id;
    chips.append(chip);
  }
}

chips.addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  filtroCategoria.value = chip.dataset.id;
  cargarProductos();
});

function marcarChip() {
  chips.querySelectorAll(".chip").forEach(c =>
    c.classList.toggle("activo", c.dataset.id === filtroCategoria.value)
  );
}

// ---------- Listar productos (GET /productos) ----------
function tarjetaProducto(p) {
  const art = document.createElement("article");
  art.className = "tarjeta producto";
  art.dataset.id = p.id;

  const img = document.createElement("img");
  img.className = "producto__imagen";
  img.src = p.imagen || "img/sin-imagen.svg";
  img.alt = p.nombre;
  img.loading = "lazy";
  img.onerror = () => { img.onerror = null; img.src = "img/sin-imagen.svg"; };

  const cuerpo = document.createElement("div");
  cuerpo.className = "producto__cuerpo";
  cuerpo.innerHTML = `
    <span class="etiqueta"></span>
    <h3 class="producto__nombre"></h3>
    <p class="producto__ref"></p>
    <p class="producto__precio"></p>
    <p class="producto__precios-mayor"></p>
    <div class="producto__stock"><span class="stock-texto"></span></div>`;
  // textContent (no innerHTML) para los datos: así nada se ejecuta como HTML
  cuerpo.querySelector(".etiqueta").textContent = p.categoria;
  cuerpo.querySelector(".producto__nombre").textContent = p.nombre;
  cuerpo.querySelector(".producto__ref").textContent = p.referencia ? `Ref. ${p.referencia}` : "Sin referencia";
  cuerpo.querySelector(".producto__precio").textContent = pesos.format(p.precio);

  const acciones = document.createElement("div");
  acciones.className = "producto__acciones";

  if (esAdmin()) {
    // Admin: precios por mayor, botones de stock (PATCH), Editar (PUT) y Borrar (DELETE)
    const mayor = [];
    if (p.precio_mayorista) mayor.push(`Mayorista ${pesos.format(p.precio_mayorista)}`);
    if (p.precio_distribuidor) mayor.push(`Distribuidor ${pesos.format(p.precio_distribuidor)}`);
    cuerpo.querySelector(".producto__precios-mayor").textContent = mayor.join(" · ");
    cuerpo.querySelector(".producto__stock").insertAdjacentHTML("beforeend", `
      <div class="stock-botones">
        <button type="button" data-accion="restar" aria-label="Restar 1 al stock">−</button>
        <button type="button" data-accion="sumar" aria-label="Sumar 1 al stock">+</button>
      </div>`);
    acciones.innerHTML = `
      <button class="boton boton--borde boton--chico" type="button" data-accion="editar">Editar</button>
      <button class="boton boton--peligro boton--chico" type="button" data-accion="borrar">Borrar</button>`;
    // Admin: lista de tonos (solo para ver; se cambian en Editar)
    if (p.tonos.length > 0) {
      const listaTonos = document.createElement("p");
      listaTonos.className = "producto__tonos-lista";
      listaTonos.textContent = `${p.tonos.length} tono${p.tonos.length === 1 ? "" : "s"}: ${p.tonos.join(", ")}`;
      cuerpo.append(listaTonos);
    }
  } else {
    // Usuario: escoger tono (si el producto tiene) y agregar al carrito
    if (p.tonos.length === 1) {
      const unico = document.createElement("p");
      unico.className = "producto__tono-unico";
      unico.textContent = `Tono: ${p.tonos[0]}`;
      cuerpo.append(unico);
    } else if (p.tonos.length > 1) {
      const campo = document.createElement("div");
      campo.className = "campo producto__tono";
      campo.innerHTML = `
        <label>Tono</label>
        <select data-tono><option value="">Escoge un tono…</option></select>
        <p class="error-campo" data-error="tono"></p>`;
      const select = campo.querySelector("select");
      select.id = `tono-${p.id}`;
      campo.querySelector("label").htmlFor = select.id;
      p.tonos.forEach(t => select.append(new Option(t, t)));
      cuerpo.append(campo);
    }
    acciones.innerHTML = `
      <button class="boton boton--primario boton--chico" type="button" data-accion="carrito">Agregar al carrito</button>`;
  }

  pintarStock(art, p.stock, cuerpo);
  art.append(img, cuerpo, acciones);
  return art;
}

function pintarStock(tarjeta, stock, cuerpo = tarjeta) {
  const span = cuerpo.querySelector(".stock-texto");
  if (stock <= 0) {
    span.innerHTML = `<span class="agotado">Agotado</span>`;
  } else {
    span.innerHTML = esAdmin() ? `Stock: <strong>${stock}</strong>` : `Disponibles: <strong>${stock}</strong>`;
  }
  const restar = cuerpo.querySelector('[data-accion="restar"]');
  if (restar) restar.disabled = stock <= 0;
  const botonCarrito = tarjeta.querySelector('[data-accion="carrito"]');
  if (botonCarrito) {
    botonCarrito.disabled = stock <= 0;
    botonCarrito.textContent = stock <= 0 ? "Agotado" : "Agregar al carrito";
  }
}

let peticionActual = 0;
async function cargarProductos() {
  marcarChip();
  const numero = ++peticionActual; // si llega una respuesta vieja, se ignora
  mostrarAviso(mensajeLista, "");
  try {
    const productos = await listarProductos({
      buscar: buscar.value.trim(),
      categoria: filtroCategoria.value
    });
    if (numero !== peticionActual) return;

    productosVisibles.clear();
    productos.forEach(p => productosVisibles.set(p.id, p));
    lista.replaceChildren(...productos.map(tarjetaProducto));
    if (productos.length === 0) {
      lista.innerHTML = `<p class="vacio">No hay productos con esos filtros.</p>`;
    }
    contador.textContent = `${productos.length} producto${productos.length === 1 ? "" : "s"}`;
  } catch (error) {
    mostrarAviso(mensajeLista, error.message);
    contador.textContent = "";
  }
}

let esperaBusqueda;
buscar.addEventListener("input", () => {
  clearTimeout(esperaBusqueda);
  esperaBusqueda = setTimeout(cargarProductos, 300);
});
filtroCategoria.addEventListener("change", cargarProductos);

// ---------- Admin: formulario para crear (POST) y editar (PUT) ----------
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

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(form);
  mostrarAviso(avisoForm, "");

  const datos = leerFormulario(form);
  // Los inputs numéricos llegan como texto: se mandan como número (o vacío si no se llenaron)
  for (const campo of ["categoria_id", "precio", "precio_mayorista", "precio_distribuidor", "stock"]) {
    datos[campo] = datos[campo] === "" ? null : Number(datos[campo]);
  }
  // "01, 02 Rosado, 03"  ->  ["01", "02 Rosado", "03"]
  datos.tonos = datos.tonos.split(",").map(t => t.trim()).filter(Boolean);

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

// ---------- Acciones de cada tarjeta ----------
lista.addEventListener("click", async (e) => {
  const boton = e.target.closest("[data-accion]");
  if (!boton) return;
  const tarjeta = boton.closest(".producto");
  const id = Number(tarjeta.dataset.id);
  const accion = boton.dataset.accion;

  try {
    // Usuario: agregar al carrito (carrito.page.js), con el tono escogido
    if (accion === "carrito") {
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

    // Admin: GET /productos/:id -> datos frescos de la API para el formulario
    if (accion === "editar") {
      abrirFormulario(await obtenerProducto(id));
    }

    // Admin: PATCH /productos/:id con solo el stock
    if (accion === "sumar" || accion === "restar") {
      const actual = Number(tarjeta.querySelector(".stock-texto strong")?.textContent ?? 0);
      const nuevo = accion === "sumar" ? actual + 1 : actual - 1;
      boton.disabled = true;
      const producto = await cambiarProducto(id, { stock: nuevo });
      productosVisibles.set(id, producto);
      pintarStock(tarjeta, producto.stock);
      boton.disabled = false;
    }

    // Admin: DELETE /productos/:id
    if (accion === "borrar") {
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
          const total = lista.querySelectorAll(".producto").length;
          contador.textContent = `${total} producto${total === 1 ? "" : "s"}`;
        } catch (error) {
          if (!manejarError(error)) mostrarToast(error.message, "error");
        }
      }, { once: true });
    }
  } catch (error) {
    boton.disabled = false;
    if (error.status === 400 && error.errores?.stock) return mostrarToast(error.errores.stock, "error");
    if (!manejarError(error)) mostrarToast(error.message, "error");
  }
});

// ---------- Inicio ----------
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
