// catalogo.js (VERSIÓN COMPLETA + NOTIFICACIÓN PROFESIONAL)
const API_URL = 'http://localhost:3000/api/productos';
const CATEGORIAS_API = 'http://localhost:3000/api/categorias';

// Elementos del DOM
const grid = document.getElementById('catalogoGrid');
const cartCountEl = document.getElementById('cartCount');
const btnCart = document.getElementById('btnCart');
const sidebar = document.querySelector('.sidebar ul');

// Crear modal si no existe
crearModalProducto();

// Estado global
let categoriasCache = [];
let productosCache = [];
let searchText = "";
let sortOption = "relevancia";

// NOTIFICACIÓN
function showNotification(msg = "Producto agregado al carrito") {
    const notif = document.getElementById("notif");
    notif.textContent = msg;
    notif.classList.add("show");

    setTimeout(() => {
        notif.classList.remove("show");
    }, 1800);
}

// ================================
// Carrito
// ================================
function getCart() {
  try {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem('cart', JSON.stringify(cart));
    if (cartCountEl) {
      cartCountEl.textContent = cart.reduce((s, i) => s + Number(i.cantidad || 0), 0);
    }
  } catch (e) {
    console.error("Error guardando carrito", e);
  }
}

// ================================
// authFetch
// ================================
async function authFetch(url, options = {}) {
  const token = localStorage.getItem('token');
  options.headers = {
    ...options.headers,
    "Content-Type": "application/json"
  };
  if (token) options.headers["Authorization"] = `Bearer ${token}`;

  try {
    const resp = await fetch(url, options);
    return resp;
  } catch (err) {
    console.error("Fetch failed:", url, err);
    throw err;
  }
}

// Obtener nombre categoría
function getCategoriaNombreFromProduct(p) {
  if (!p) return "Sin categoría";
  if (p.categoria && p.categoria.nombre) return p.categoria.nombre;
  if (p.categoria_nombre) return p.categoria_nombre;

  if (p.categoria_id) {
    const c = categoriasCache.find(x => Number(x.id) === Number(p.categoria_id));
    if (c) return c.nombre;
  }
  return "Sin categoría";
}

// ================================
// Render productos
// ================================
function renderProducts(lista) {
  if (!grid) return;
  grid.innerHTML = "";

  if (!Array.isArray(lista) || lista.length === 0) {
    grid.innerHTML = "<p>No hay productos para mostrar.</p>";
    return;
  }

  lista.forEach(p => {
    const card = document.createElement("div");
    card.className = "card product";

    const precio = (p.precio_venta != null && !isNaN(Number(p.precio_venta)))
      ? Number(p.precio_venta).toFixed(2)
      : "0.00";

    const nombre = p.producto || p.nombre || "Sin nombre";

    const realId = p.id || p.producto_id || p.id_producto;

    card.innerHTML = `
      <img src="${p.imagen_url || '../img/no-image.png'}" alt="${nombre}" class="product-img">
      <h3 class="product-click">${nombre}</h3>
      <p class="category">${getCategoriaNombreFromProduct(p)}</p>
      <p class="price">$${precio}</p>
    `;

    card.addEventListener("click", () => abrirModalProducto(p));
    grid.appendChild(card);
  });
}

// ================================
// Filtros
// ================================
function aplicarFiltros() {
  let lista = [...productosCache];

  lista = lista.filter(p => p._visible !== false);

  if (searchText.trim() !== "") {
    const t = searchText.toLowerCase();
    lista = lista.filter(p => {
      const nombre = (p.producto || p.nombre || "").toLowerCase();
      const desc = (p.descripcion || "").toLowerCase();
      return nombre.includes(t) || desc.includes(t);
    });
  }

  switch (sortOption) {
    case "precio-asc":
      lista.sort((a, b) => (Number(a.precio_venta) || 0) - (Number(b.precio_venta) || 0));
      break;
    case "precio-desc":
      lista.sort((a, b) => (Number(b.precio_venta) || 0) - (Number(a.precio_venta) || 0));
      break;
    default:
      lista.sort((a, b) => (b.id || 0) - (a.id || 0));
      break;
  }

  renderProducts(lista);
}

// Cargar categorías
async function loadCategorias() {
  try {
    const res = await authFetch(CATEGORIAS_API);
    if (!res.ok) return;

    categoriasCache = await res.json();

    sidebar.innerHTML = `<li><button class="filter-btn" data-category="todos">Todos</button></li>`;

    categoriasCache.forEach(cat => {
      sidebar.innerHTML += `<li><button class="filter-btn" data-category="${cat.id}">${cat.nombre}</button></li>`;
    });

    activarBotonesFiltro();
  } catch (err) {
    console.error("Error en loadCategorias:", err);
  }
}

function activarBotonesFiltro() {
  const botones = sidebar.querySelectorAll(".filter-btn");

  botones.forEach(btn => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.category;

      if (value === "todos") {
        productosCache.forEach(p => p._visible = true);
      } else {
        productosCache.forEach(p => 
          p._visible = p.categoria && Number(p.categoria.id) === Number(value)
        );
      }

      aplicarFiltros();
    });
  });
}

// Cargar productos
async function loadProducts() {
  try {
    const resp = await authFetch(API_URL);

    if (!resp.ok) {
      grid.innerHTML = "<p style='color:red;'>Error cargando productos.</p>";
      return;
    }

    productosCache = await resp.json();
    productosCache.forEach(p => p._visible = true);

    aplicarFiltros();
  } catch (err) {
    console.error("Error en loadProducts:", err);
  }
}

// ================================
// Agregar al carrito + notificación
// ================================
function addToCart(item) {
  const cart = getCart();
  const exists = cart.find(i => Number(i.id) === Number(item.id));

  if (exists) {
    exists.cantidad += item.cantidad;
  } else {
    cart.push(item);
  }

  saveCart(cart);

  // 🔔 Notificación en vez de alert
  showNotification("Producto agregado al carrito");
}

if (btnCart) {
  btnCart.addEventListener("click", () => {
    window.location.href = "carrito.html";
  });
}

// Buscar
const searchInput = document.getElementById("searchInput");
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    searchText = e.target.value || "";
    aplicarFiltros();
  });
}

// Ordenar
const sortSelect = document.getElementById("sortSelect");
if (sortSelect) {
  sortSelect.addEventListener("change", (e) => {
    sortOption = e.target.value;
    aplicarFiltros();
  });
}

// ================================
// MODAL
// ================================
function crearModalProducto() {
  if (document.getElementById("modalProducto")) return;

  const modal = document.createElement("div");
  modal.id = "modalProducto";
  modal.className = "modal hidden";

  modal.innerHTML = `
    <div class="modal-content">
      <button id="closeModal" class="close">&times;</button>

      <img id="mImagen" class="modal-img" />

      <h3 id="mNombre"></h3>
      <p id="mDescripcion"></p>
      <p id="mCategoria"></p>
      <p id="mStock"></p>
      <p class="price" id="mPrecio"></p>

      <div class="quantity-box">
        <button id="menosBtn">-</button>
        <input type="number" id="cantidadInput" value="1" min="1">
        <button id="masBtn">+</button>
      </div>

      <button id="mAgregar" class="btn primary">Agregar al carrito</button>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById("closeModal").onclick = () =>
    modal.classList.add("hidden");

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
}

function abrirModalProducto(p) {
  const modal = document.getElementById("modalProducto");

  document.getElementById("mImagen").src = p.imagen_url || "../img/no-image.png";
  document.getElementById("mNombre").textContent = p.nombre || p.producto;
  document.getElementById("mCategoria").textContent = "Categoría: " + getCategoriaNombreFromProduct(p);
  document.getElementById("mDescripcion").textContent = p.descripcion || "";
  document.getElementById("mPrecio").textContent = "$" + Number(p.precio_venta || p.precio || 0).toFixed(2);
  document.getElementById("mStock").textContent = "Stock: " + (p.stock || 0);

  const realId = p.id || p.producto_id || p.id_producto;

  const input = document.getElementById("cantidadInput");
  input.value = 1;
  input.min = 1;
  if (p.stock) input.max = p.stock;

  const menosBtn = document.getElementById("menosBtn");
  const masBtn = document.getElementById("masBtn");

  menosBtn.onclick = () => {
    const val = Number(input.value);
    if (val > 1) input.value = val - 1;
  };

  masBtn.onclick = () => {
    const val = Number(input.value);
    if (!input.max || val < Number(input.max)) {
      input.value = val + 1;
    }
  };

  const agregarBtn = document.getElementById("mAgregar");
  agregarBtn.onclick = () => {
    addToCart({
      id: realId,
      producto: p.nombre || p.producto,
      precio: Number(p.precio_venta || p.precio || 0),
      cantidad: Number(input.value),
      imagen: p.imagen_url,
      categoria: getCategoriaNombreFromProduct(p)
    });

    modal.classList.add("hidden");
  };

  modal.classList.remove("hidden");
}

// ================================
// Init
// ================================
async function init() {
  saveCart(getCart());
  await loadCategorias();
  await loadProducts();
}

init();
