// ============================
//  REFERENCIAS DEL DOM
// ============================
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const btnCheckout = document.getElementById("btnCheckout");
const checkoutForm = document.getElementById("checkoutForm");
const formEnvio = document.getElementById("formEnvio");
const notif = document.getElementById("notification");

// ============================
//  UTILIDADES DEL CARRITO
// ============================
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch (e) {
    console.error("Error leyendo carrito:", e);
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// ============================
//  NOTIFICACIONES
// ============================
function showNotification(msg, type = "info") {
  if (!notif) return;

  notif.textContent = msg;
  notif.classList.remove("hidden");

  const styles = {
    success: "linear-gradient(90deg,#ff8c42,#ff6b00)",
    error: "linear-gradient(90deg,#ff3b30,var(--accent))",
    info: "linear-gradient(90deg,#007aff,#0a84ff)"
  };

  notif.style.background = styles[type] || styles.info;
  notif.style.color = "#fff";

  clearTimeout(notif._hideTimeout);
  notif._hideTimeout = setTimeout(() => notif.classList.add("hidden"), 2500);
}

// ============================
//  RENDERIZAR CARRITO
// ============================
function renderCart() {
  const cart = getCart();
  cartItemsEl.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = "<p>Tu carrito está vacío 🛒</p>";
    cartTotalEl.textContent = "0.00";
    return;
  }

  cart.forEach((item, idx) => {
    const precio = Number(item.precio_venta || item.precio || 0);
    const imagen = item.imagen_url || item.imagen || "../img/no-image.png";
    const cantidad = Number(item.cantidad) || 1;
    const nombre = item.producto;

    const subtotal = precio * cantidad;
    total += subtotal;

    const card = document.createElement("div");
    card.classList.add("card", "product");

    card.innerHTML = `
      <img src="${imagen}" alt="${nombre}">
      <h4>${nombre}</h4>
      <span class="price">$${subtotal.toFixed(2)}</span>

      <div class="actions">
        <input type="number" 
               min="1" 
               value="${cantidad}" 
               data-idx="${idx}" 
               class="qty" 
               style="width:64px;">

        <button class="btn danger" data-idx="${idx}">Eliminar</button>
      </div>
    `;

    cartItemsEl.appendChild(card);
  });

  cartTotalEl.textContent = total.toFixed(2);
  asignarEventos();
}

// ============================
//  EVENTOS DINÁMICOS
// ============================
function asignarEventos() {
  document.querySelectorAll(".qty").forEach(input => {
    input.addEventListener("change", (e) => {
      const idx = e.target.dataset.idx;
      const cart = getCart();

      let valor = Number(e.target.value);
      if (valor < 1 || isNaN(valor)) valor = 1;

      cart[idx].cantidad = valor;
      saveCart(cart);
      renderCart();
    });
  });

  document.querySelectorAll(".btn.danger").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const idx = e.target.dataset.idx;
      const cart = getCart();

      cart.splice(idx, 1);
      saveCart(cart);
      renderCart();

      showNotification("Producto eliminado del carrito", "error");
    });
  });
}

// ============================
//  MOSTRAR FORMULARIO CHECKOUT
// ============================
btnCheckout.addEventListener("click", () => {
  checkoutForm.classList.toggle("hidden");
});

// ============================
//  CHECKOUT (Envío al backend)
// ============================
formEnvio.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("token");
  if (!token) {
    showNotification("Debes iniciar sesión", "error");
    return;
  }

  const cart = getCart();
  if (cart.length === 0) {
    showNotification("Tu carrito está vacío", "error");
    return;
  }

  // Datos de envío
  const envio = {
    nombre: formEnvio.nombre.value || null,
    telefono: formEnvio.telefono.value || null,
    direccion: formEnvio.direccion.value || null,
    ciudad: formEnvio.ciudad.value || null,
    email: formEnvio.email?.value || null,
    notas: formEnvio.notas?.value || null
  };

  // Items validados
  const items = cart
    .map(p => ({
      product_id: Number(p.id),
      cantidad: Number(p.cantidad)
    }))
    .filter(p => p.product_id && p.cantidad > 0);

  if (items.length === 0) {
    showNotification("Carrito inválido", "error");
    return;
  }

  const metodo_pago = formEnvio.metodo_pago?.value || "efectivo";

  const payload = { items, metodo_pago, envio };

  try {
    const resp = await fetch("http://localhost:3000/api/ventas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await resp.json();
    console.log("Respuesta del backend:", data); // Para depuración

    if (!resp.ok) {
      showNotification(data.message || "Error al registrar la venta", "error");
      return;
    }

    showNotification("Compra realizada con éxito", "success");
    localStorage.removeItem("cart");
    renderCart();
    checkoutForm.classList.add("hidden");

  } catch (error) {
    console.error(error);
    showNotification("Error inesperado en la venta", "error");
  }
});

// ============================
//  INICIALIZAR
// ============================
renderCart();
