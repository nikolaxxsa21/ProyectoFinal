const API_URL = "http://localhost:3000/api/auth/users";
const tableBody = document.querySelector("#userTable tbody");
const modal = document.getElementById("editModal");
const editForm = document.getElementById("editForm");
const closeModal = document.getElementById("closeModal");

// Token
const token = localStorage.getItem("token");

// ===============================
// Cargar usuarios
// ===============================
async function loadUsers() {
  const res = await fetch(API_URL, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) return alert("Error al cargar usuarios");

  const users = await res.json();
  tableBody.innerHTML = "";

  users.forEach((user) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${user.id}</td>
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.rol}</td>
      <td>
        <button class="action-btn edit-btn" onclick="editUser(${user.id}, '${user.name}', '${user.email}', '${user.rol}')">Editar</button>
        <button class="action-btn delete-btn" onclick="deleteUser(${user.id})">Eliminar</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// ===============================
// Abrir modal para editar
// ===============================
function editUser(id, name, email, rol) {
  modal.style.display = "flex"; // Centrado real

  document.getElementById("editId").value = id;
  document.getElementById("editName").value = name;
  document.getElementById("editEmail").value = email;
  document.getElementById("editRol").value = rol;
}

// ===============================
// Guardar cambios
// ===============================
editForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("editId").value;
  const name = document.getElementById("editName").value;
  const email = document.getElementById("editEmail").value;
  const rol = document.getElementById("editRol").value;

  const resp = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name, email, rol }),
  });

  if (resp.ok) {
    modal.style.display = "none";
    loadUsers();
  } else {
    alert("❌ Error al actualizar");
  }
});

// ===============================
// Cerrar modal
// ===============================
closeModal.addEventListener("click", () => {
  modal.style.display = "none";
});

// ===============================
// Evitar que el modal se abra al cargar
// ===============================
modal.style.display = "none";

// Cargar lista
loadUsers();
