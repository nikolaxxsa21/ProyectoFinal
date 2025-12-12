const API_URL = 'http://localhost:3000/api/productos';

// IDs correctos
const grid = document.getElementById('catalogoGrid');
const cartCountEl = document.getElementById('cartCount');
const btnCart = document.getElementById('btnCart');

function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  cartCountEl.textContent = cart.reduce((s, i) => s + Number(i.cantidad), 0);
}

// Helper fetch con JWT
async function authFetch(url, options = {}) {
  const token = localStorage.getItem('token');
  options.headers = {
    ...options.headers,
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
  return fetch(url, options);
}

async function loadProducts() {
  try {
    const resp = await authFetch(API_URL);
    if (!resp.ok) throw new Error('No autorizado o error en el servidor');

    const data = await resp.json();
    grid.innerHTML = '';

    data.forEach(p => {
      const card = document.createElement('div');
      card.className = 'card product';

      card.innerHTML = `
        <img src="${p.imagen_url || '../img/no-image.png'}" alt="${p.producto}" />
        <h3>${p.producto}</h3>
        <p class="muted">${p.descripcion || ''}</p>
        <p class="category">Otros</p>
        <p class="price">$${Number(p.precio_venta).toFixed(2)}</p>

        <div class="actions">
          <input type="number" min="1" value="1" id="qty-${p.id}" style="width:64px" />
          <button data-id="${p.id}" class="btn primary">Añadir al carrito</button>
        </div>
      `;

      grid.appendChild(card);

      // Botón carrito
      const btn = card.querySelector('button');
      btn.addEventListener('click', () => {
        const qty = Number(document.getElementById(`qty-${p.id}`).value) || 1;

        addToCart({
          id: p.id,
          producto: p.producto,
          precio: Number(p.precio_venta),
          cantidad: qty,
          imagen: p.imagen_url || '',
          categoria: "Otros"
        });
      });
    });

  } catch (error) {
    console.error('Error cargando productos:', error);
    grid.innerHTML = '<p style="color:red;">Error cargando productos. ¿Estás logueado?</p>';
  }
}

function addToCart(item) {
  const cart = getCart();
  const exists = cart.find(i => Number(i.id) === Number(item.id));

  if (exists) {
    exists.cantidad = Number(exists.cantidad) + Number(item.cantidad);
  } else {
    cart.push(item);
  }

  saveCart(cart);
  alert('Añadido al carrito');
}

// Carrito flotante → redirige a carrito.html
btnCart.addEventListener('click', () => {
  window.location.href = 'carrito.html';
});

function init() {
  const cart = getCart();
  cartCountEl.textContent = cart.reduce((s, i) => s + Number(i.cantidad), 0);
  loadProducts();
}

init();
