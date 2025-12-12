/* =====================================================
   🛒 UTILIDADES DEL CARRITO
===================================================== */

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartCount() {
  const el = document.getElementById("cartCount");
  if (!el) return;
  el.textContent = String(getCart().length);
}

function showNotification(msg) {
  const notif = document.getElementById("notification");
  if (!notif) return;
  notif.textContent = msg;
  notif.classList.remove("hidden");

  if (notif._hideTimeout) clearTimeout(notif._hideTimeout);
  notif._hideTimeout = setTimeout(() => notif.classList.add("hidden"), 2000);
}

function addToCart(product) {
  const cart = getCart();
  cart.push(product);
  saveCart(cart);
  updateCartCount();
  showNotification("Producto agregado");
}

/* =====================================================
   🌐 INICIO DEL DOM
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  
  /* ------------------------------
     🔵 MODAL DEL CATÁLOGO
  ------------------------------ */

  let currentProduct = null;
  let carouselImgs = [];
  let carouselIndex = 0;
  let carouselInterval = null;

  const modal = document.getElementById("productModal");
  const closeModal = document.getElementById("closeModal");
  const btnAddCart = document.getElementById("btnAddCart");

  function openModal(product) {
    if (!modal) return;
    currentProduct = product;

    const nameEl = document.getElementById("modalName");
    const descEl = document.getElementById("modalDesc");
    const priceEl = document.getElementById("modalPrice");
    const carouselImg = document.getElementById("carouselImg");

    if (nameEl) nameEl.textContent = product.name;
    if (descEl) descEl.textContent = product.desc;
    if (priceEl) priceEl.textContent = "$" + product.price;

    carouselImgs = product.imgs || [];
    carouselIndex = 0;

    if (carouselImg) carouselImg.src = carouselImgs[0] || "";

    if (carouselInterval) clearInterval(carouselInterval);
    if (carouselImgs.length > 1) {
      carouselInterval = setInterval(() => {
        carouselIndex = (carouselIndex + 1) % carouselImgs.length;
        carouselImg.src = carouselImgs[carouselIndex];
      }, 2000);
    }

    modal.classList.remove("hidden");
  }

  if (closeModal && modal) {
    closeModal.addEventListener("click", () => {
      modal.classList.add("hidden");
      if (carouselInterval) clearInterval(carouselInterval);
    });
  }

  if (btnAddCart) {
    btnAddCart.addEventListener("click", () => {
      if (currentProduct) addToCart(currentProduct);
    });
  }

  const productEls = document.querySelectorAll(".product");
  productEls.forEach(el => {
    el.addEventListener("click", () => {
      const product = {
        id: el.dataset.id,
        name: el.dataset.name,
        price: el.dataset.price,
        desc: el.dataset.desc,
        imgs: el.dataset.imgs ? el.dataset.imgs.split(",") : [el.querySelector("img")?.src]
      };
      openModal(product);
    });
  });

  /* ------------------------------
     🔍 BÚSQUEDA − ORDEN − FILTROS
  ------------------------------ */

  const searchInput = document.querySelector(".search input");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.toLowerCase().trim();
      document.querySelectorAll(".product").forEach(prod => {
        const name = prod.querySelector("h4")?.textContent?.toLowerCase() || "";
        prod.style.display = name.includes(query) ? "flex" : "none";
      });
    });
  }

  const sortSelect = document.getElementById("sortSelect");
  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      const grid = document.querySelector(".grid");
      if (!grid) return;

      const productsArray = Array.from(grid.querySelectorAll(".product"));
      let sorted = [...productsArray];

      if (sortSelect.value === "precio-asc") {
        sorted.sort((a, b) => parseFloat(a.dataset.price) - parseFloat(b.dataset.price));
      } 
      else if (sortSelect.value === "precio-desc") {
        sorted.sort((a, b) => parseFloat(b.dataset.price) - parseFloat(a.dataset.price));
      }

      grid.innerHTML = "";
      sorted.forEach(p => grid.appendChild(p));
    });
  }

  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.category;

      document.querySelectorAll(".product").forEach(prod => {
        prod.style.display = (category === "todos" || prod.dataset.category === category)
          ? "flex"
          : "none";
      });
    });
  });

  updateCartCount();
});


/* =====================================================
   🌟 MODAL DEL INDEX (COVER PRINCIPAL)
===================================================== */

const indexModal = document.getElementById("indexModal");
const indexClose = document.getElementById("indexClose");

const indexImg = document.getElementById("indexModalImg");
const indexName = document.getElementById("indexModalName");
const indexDesc = document.getElementById("indexModalDesc");
const indexPrice = document.getElementById("indexModalPrice");

const indexNotification = document.getElementById("indexNotification");
const indexAddCartBtn = document.getElementById("indexAddCart");

// Cards del INDEX
const indexProducts = document.querySelectorAll(".hero-left .product");

indexProducts.forEach(card => {
  card.addEventListener("click", () => {
    indexImg.src = card.querySelector("img")?.src;
    indexName.textContent = card.dataset.name;
    indexDesc.textContent = card.dataset.desc;
    indexPrice.textContent = "$" + card.dataset.price;

    indexModal.classList.remove("hidden");
  });
});

// Cerrar modal
indexClose.addEventListener("click", () => {
  indexModal.classList.add("hidden");
});

// Cerrar al hacer clic afuera
indexModal.addEventListener("click", e => {
  if (e.target === indexModal) indexModal.classList.add("hidden");
});

// Agregar al carrito desde el INDEX
indexAddCartBtn.addEventListener("click", () => {
  indexNotification.textContent = "Producto agregado al carrito";
  indexNotification.classList.remove("hidden");

  setTimeout(() => {
    indexNotification.classList.add("hidden");
  }, 2500);
});


/* =====================================================
   🔴 CERRAR SESIÓN
===================================================== */

document.getElementById("btnLogout")?.addEventListener("click", () => {
  localStorage.removeItem("token");
  window.location.href = "login.html";
});
