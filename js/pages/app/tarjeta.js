// app.html · 5) La tarjeta de cada producto
// Arma el HTML de un producto. Lo que se ve depende del rol:
// - Admin: precios por mayor, stock − / +, lista de tonos, Editar y Borrar.
// - Cliente: selector de tono (si tiene) y "Agregar al carrito".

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
    partesAdmin(p, cuerpo, acciones);
  } else {
    partesCliente(p, cuerpo, acciones);
  }

  pintarStock(art, p.stock, cuerpo);
  art.append(img, cuerpo, acciones);
  return art;
}

// Admin: precios por mayor, botones de stock (PATCH), Editar (PUT), Borrar (DELETE) y tonos
function partesAdmin(p, cuerpo, acciones) {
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

  // Lista de tonos (solo para ver; se cambian en Editar)
  if (p.tonos.length > 0) {
    const listaTonos = document.createElement("p");
    listaTonos.className = "producto__tonos-lista";
    listaTonos.textContent = `${p.tonos.length} tono${p.tonos.length === 1 ? "" : "s"}: ${p.tonos.join(", ")}`;
    cuerpo.append(listaTonos);
  }
}

// Cliente: escoger tono (si el producto tiene) y agregar al carrito
function partesCliente(p, cuerpo, acciones) {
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

// Texto del stock y botones que dependen de él (se usa también al cambiar el stock)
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
