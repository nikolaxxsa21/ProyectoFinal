const token = localStorage.getItem('token');

if (!token) {
  alert('Inicia sesión');
  window.location.href = '../pages/login.html';
}

// Elementos del DOM
const tablaVentas = document.getElementById('tablaVentas');
const buscarCliente = document.getElementById('buscarCliente');
const buscarFecha = document.getElementById('buscarFecha');

// Aquí guardamos todas las ventas
let ventasData = [];

// ===============================
//  Cargar historial de ventas
// ===============================
async function loadHistorial() {
  try {
    const resp = await fetch('http://localhost:3000/api/ventas', {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    let data;
    try {
      data = await resp.json();
    } catch (e) {
      console.error("La API no devolvió JSON válido:", e);
      ventasData = [];
      return alert("Error: La API no devolvió datos válidos.");
    }

    // Validar que sea un array
    if (!Array.isArray(data)) {
      console.error("La API no devolvió un array:", data);
      ventasData = [];
      return alert(data.message || "Error: la API devolvió un formato inesperado.");
    }

    ventasData = data;
    renderVentas(data);

  } catch (err) {
    console.error(err);
    alert("Error cargando ventas");
  }
}

// ===============================
//  Renderizar tabla de ventas
// ===============================
function renderVentas(data) {
  tablaVentas.innerHTML = "";

  if (!data || data.length === 0) {
    tablaVentas.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; color:#777">No hay ventas</td>
      </tr>
    `;
    return;
  }

  data.forEach(v => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${v.id}</td>
      <td>${v.cliente_nombre || "No registrado"}</td>
      <td>$${Number(v.total).toFixed(2)}</td>
      <td>${v.metodo_pago || "No registrado"}</td>
      <td>${v.fecha || "No registrado"}</td>
      <td>${v.creado_por_nombre || "Sistema"}</td>
    `;

    tableAddDetalleClick(tr, v.id);
    tablaVentas.appendChild(tr);
  });
}

// ===============================
//  Click para mostrar DETALLE (MODAL)
// ===============================
function tableAddDetalleClick(row, ventaId) {
  row.style.cursor = "pointer";

  row.addEventListener("click", async () => {
    try {
      const resp = await fetch(`http://localhost:3000/api/ventas/${ventaId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const venta = await resp.json();

      if (!resp.ok) {
        alert(venta.message || "Error obteniendo detalle");
        return;
      }

      mostrarDetalleModal(venta);

    } catch (err) {
      console.error(err);
      alert("Error obteniendo detalle de venta");
    }
  });
}

// ===============================
//  Mostrar MODAL con datos completos
// ===============================
function mostrarDetalleModal(venta) {
  document.getElementById("detalleVentaId").innerText =
    `DETALLE DE VENTA #${venta.id}`;

  document.getElementById("detalleDatosCliente").innerHTML = `
    <p><strong>Nombre:</strong> ${venta.nombre_envio || venta.cliente_nombre || "No registrado"}</p>
    <p><strong>Teléfono:</strong> ${venta.telefono_envio || "No registrado"}</p>
    <p><strong>Email:</strong> ${venta.email_envio || "No registrado"}</p>
    <p><strong>Dirección:</strong> ${venta.direccion_envio || "No registrada"}</p>
    <p><strong>Ciudad:</strong> ${venta.ciudad_envio || "No registrada"}</p>
    <p><strong>Método de pago:</strong> ${venta.metodo_pago || "No registrado"}</p>
    <p><strong>Total:</strong> $${Number(venta.total).toFixed(2)}</p>
    <p><strong>Notas:</strong> ${venta.notas_envio || "Sin notas"}</p>
  `;

  let html = "";
  if (Array.isArray(venta.detalle) && venta.detalle.length > 0) {
    venta.detalle.forEach(d => {
      html += `
        <div class="mb-2">
          <strong>${d.producto_nombre}</strong>
          x${d.cantidad} — $${Number(d.subtotal).toFixed(2)}
        </div>
      `;
    });
  } else {
    html = "<p>No hay detalles disponibles</p>";
  }

  document.getElementById("detalleVentaItems").innerHTML = html;

  const modal = new bootstrap.Modal(
    document.getElementById("detalleVentaModal")
  );
  modal.show();
}

// ===============================
//  Filtros
// ===============================
function aplicarFiltros() {
  let filtrado = ventasData;

  const clienteTxt = buscarCliente.value.trim().toLowerCase();
  const fechaTxt = buscarFecha.value;

  if (clienteTxt) {
    filtrado = filtrado.filter(v =>
      (v.cliente_nombre || "").toLowerCase().includes(clienteTxt)
    );
  }

  if (fechaTxt) {
    filtrado = filtrado.filter(v =>
      v.fecha && v.fecha.startsWith(fechaTxt)
    );
  }

  renderVentas(filtrado);
}

buscarCliente.addEventListener('input', aplicarFiltros);
buscarFecha.addEventListener('change', aplicarFiltros);

// ===============================
//  Inicializar
// ===============================
loadHistorial();
