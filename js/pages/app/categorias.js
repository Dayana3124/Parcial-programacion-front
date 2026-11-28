// app.html · 4) Categorías (GET /categorias)
// Llena el filtro, los botones (chips) y el <select> del formulario del admin.

const filtroCategoria = document.querySelector("#filtro-categoria");
const chips = document.querySelector("#chips-categorias");
const selectCategoria = document.querySelector("#p-categoria");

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

// Al tocar un chip se filtra por esa categoría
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
