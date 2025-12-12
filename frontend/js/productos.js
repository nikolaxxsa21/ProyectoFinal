document.addEventListener('DOMContentLoaded', () => {

  // ============================================
  // API
  // ============================================
  const API_URL = "http://localhost:3000/api/productos";
  const CATEGORIAS_API = "http://localhost:3000/api/categorias";

  const listaProductos = document.getElementById("listaProductos");
  const form = document.getElementById("productoForm");
  const editForm = document.getElementById("editForm");
  const modal = document.getElementById("editModal");
  const closeModal = document.getElementById("closeModal");

  const categoriaSelect = document.getElementById("categoria");
  const editCategoria = document.getElementById("editCategoria");

  // Inputs edición
  const editId = document.getElementById("editId");
  const editProducto = document.getElementById("editProducto");
  const editDescripcion = document.getElementById("editDescripcion");
  const editPrecioCompra = document.getElementById("editPrecioCompra");
  const editPrecioVenta = document.getElementById("editPrecioVenta");
  const editStock = document.getElementById("editStock");
  const editImagenUrl = document.getElementById("editImagenUrl");
  const editFechaCompra = document.getElementById("editFechaCompra");

  let productosCache = [];

  // =========================================================
  // FUNCIONES SWEETALERT PERSONALIZADAS
  // =========================================================
  function sweetModal({ icon = "❗", title = "Mensaje", message = "", buttons = [] }) {
    const modal = document.getElementById("modalGlobal");
    const sweetIcon = document.getElementById("sweetIcon");
    const sweetTitle = document.getElementById("sweetTitle");
    const sweetMessage = document.getElementById("sweetMessage");
    const sweetButtons = document.getElementById("sweetButtons");

    sweetIcon.textContent = icon;
    sweetTitle.textContent = title;
    sweetMessage.innerHTML = message;

    sweetButtons.innerHTML = "";

    buttons.forEach(btn => {
      const b = document.createElement("button");
      b.textContent = btn.text;
      b.className = "sweet-btn " + (btn.type === "cancel" ? "cancel" : "");
      b.onclick = () => {
        if (btn.onClick) btn.onClick();
        modal.classList.add("hidden");
      };
      sweetButtons.appendChild(b);
    });

    modal.classList.remove("hidden");
  }

  function sweetError(msg) {
    sweetModal({
      icon: "❌",
      title: "Error",
      message: msg,
      buttons: [{ text: "Entendido" }]
    });
  }

  function sweetSuccess(msg) {
    sweetModal({
      icon: "✔",
      title: "Éxito",
      message: msg,
      buttons: [{ text: "OK" }]
    });
  }

  function sweetConfirm(msg, onConfirm) {
    sweetModal({
      icon: "⚠",
      title: "Confirmar",
      message: msg,
      buttons: [
        { text: "Cancelar", type: "cancel" },
        { text: "Sí, continuar", onClick: onConfirm }
      ]
    });
  }

  // =========================================================
  // FORMATEO FECHAS
  // =========================================================
  function toISODateOnly(value) {
    if (!value) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    if (value.length >= 10) return value.slice(0, 10);
    return value;
  }

  // =========================================================
  // CARGAR CATEGORÍAS
  // =========================================================
  async function cargarCategorias() {
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(CATEGORIAS_API, {
        headers: { "Authorization": `Bearer ${token}` }
      });

      const data = await res.json();

      categoriaSelect.innerHTML = '<option value="">Seleccionar categoría</option>';
      editCategoria.innerHTML = '<option value="">Seleccionar categoría</option>';

      data.forEach(cat => {
        categoriaSelect.innerHTML += `<option value="${cat.id}">${cat.nombre}</option>`;
        editCategoria.innerHTML += `<option value="${cat.id}">${cat.nombre}</option>`;
      });

    } catch (err) {
      sweetError("No se pudieron cargar las categorías.");
    }
  }

  // =========================================================
  // CARGAR LISTA DE PRODUCTOS
  // =========================================================
  async function cargarProductos() {
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(API_URL, {
        headers: { "Authorization": `Bearer ${token}` }
      });

      const data = await res.json();
      productosCache = data;

      listaProductos.innerHTML = "";

      data.forEach(p => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
          <td>${p.id}</td>
          <td>${p.producto}</td>
          <td>${p.descripcion || ""}</td>
          <td>${p.precio_venta ?? ""}</td>
          <td>${p.stock ?? 0}</td>
          <td>${p.imagen_url ? `<img src="${p.imagen_url}" />` : ""}</td>
          <td>${p.categoria?.nombre || "Otros"}</td>
          <td>${toISODateOnly(p.fecha_compra)}</td>
          <td>
            <button class="btn editar" onclick="editProduct(${p.id})">Editar</button>
            <button class="btn eliminar" onclick="deleteProduct(${p.id})">Eliminar</button>
          </td>
        `;

        listaProductos.appendChild(tr);
      });

    } catch (err) {
      sweetError("Error cargando los productos.");
    }
  }

  // =========================================================
  // VALIDACIÓN PERSONALIZADA
  // =========================================================
  function validarProducto(data) {

  // limpiar errores previos
  document.querySelectorAll("#productoForm input, #productoForm select").forEach(el => {
    el.classList.remove("input-error");
  });

  if (!data.producto.trim()) {
    const inp = document.getElementById("producto");
    inp.classList.add("input-error");
    return "El campo <b>Producto</b> es obligatorio.";
  }

  if (!data.precio_compra) {
    const inp = document.getElementById("precio_compra");
    inp.classList.add("input-error");
    return "Debes ingresar el <b>precio de compra</b>.";
  }

  if (!data.precio_venta) {
    const inp = document.getElementById("precio_venta");
    inp.classList.add("input-error");
    return "Debes ingresar el <b>precio de venta</b>.";
  }

  if (data.stock === null || data.stock === "" || isNaN(data.stock)) {
    const inp = document.getElementById("stock");
    inp.classList.add("input-error");
    return "Debes ingresar un <b>stock válido</b>.";
  }

  if (!data.fecha_compra) {
    const inp = document.getElementById("fecha_compra");
    inp.classList.add("input-error");
    return "Debe seleccionar una <b>fecha de compra</b>.";
  }

  if (!data.categoria_id) {
    const inp = document.getElementById("categoria");
    inp.classList.add("input-error");
    return "Debes seleccionar una <b>categoría</b>.";
  }

  return null;
}


  // =========================================================
  // CREAR PRODUCTO
  // =========================================================
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const producto = {
      producto: document.getElementById("producto").value,
      descripcion: document.getElementById("descripcion").value,
      precio_compra: parseFloat(document.getElementById("precio_compra").value),
      precio_venta: parseFloat(document.getElementById("precio_venta").value),
      stock: parseInt(document.getElementById("stock").value) || 0,
      imagen_url: document.getElementById("imagen_url").value,
      fecha_compra: document.getElementById("fecha_compra").value,
      categoria_id: parseInt(categoriaSelect.value)
    };

    const error = validarProducto(producto);
    if (error) return sweetError(error);

    const token = localStorage.getItem("token");

    const resp = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(producto)
    });

    if (!resp.ok) return sweetError("No se pudo crear el producto.");

    sweetSuccess("Producto agregado correctamente 🎉");
    form.reset();
    cargarProductos();
  });

  // =========================================================
  // ABRIR MODAL DE EDICIÓN
  // =========================================================
  window.editProduct = function(id) {
    const p = productosCache.find(x => x.id === id);
    if (!p) return;

    editId.value = p.id;
    editProducto.value = p.producto;
    editDescripcion.value = p.descripcion || "";
    editPrecioCompra.value = p.precio_compra || "";
    editPrecioVenta.value = p.precio_venta || "";
    editStock.value = p.stock || 0;
    editImagenUrl.value = p.imagen_url || "";
    editFechaCompra.value = toISODateOnly(p.fecha_compra);
    editCategoria.value = p.categoria?.id || "";

    modal.style.display = "flex";
  };

  // =========================================================
  // ACTUALIZAR PRODUCTO
  // =========================================================
  editForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const updated = {
      producto: editProducto.value,
      descripcion: editDescripcion.value,
      precio_compra: parseFloat(editPrecioCompra.value),
      precio_venta: parseFloat(editPrecioVenta.value),
      stock: parseInt(editStock.value) || 0,
      imagen_url: editImagenUrl.value,
      fecha_compra: editFechaCompra.value,
      categoria_id: parseInt(editCategoria.value)
    };

    const error = validarProducto(updated);
    if (error) return sweetError(error);

    const token = localStorage.getItem("token");
    const id = editId.value;

    const resp = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(updated)
    });

    if (!resp.ok) return sweetError("No se pudo actualizar el producto.");

    modal.style.display = "none";
    sweetSuccess("Producto actualizado correctamente ✔");
    cargarProductos();
  });

  closeModal.addEventListener("click", () => {
    modal.style.display = "none";
  });

  // =========================================================
  // ELIMINAR PRODUCTO CON CONFIRMACIÓN
  // =========================================================
  window.deleteProduct = function(id) {
    sweetConfirm("¿Estás seguro de eliminar este producto?", async () => {
      const token = localStorage.getItem("token");

      const resp = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (resp.ok) {
        sweetSuccess("Producto eliminado ✔");
        cargarProductos();
      } else {
        sweetError("No se pudo eliminar el producto");
      }
    });
  };

  // =========================================================
  // INICIALIZAR
  // =========================================================
  cargarCategorias();
  cargarProductos();
});
