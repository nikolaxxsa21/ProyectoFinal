// ====================================
//    LOGIN + MODALES PERSONALIZADOS
// ====================================
const form = document.getElementById("loginForm");

// Modal global
const modal = document.getElementById("modalGlobal");
const sweetTitle = document.getElementById("sweetTitle");
const sweetMessage = document.getElementById("sweetMessage");
const sweetIcon = document.getElementById("sweetIcon");
const sweetButtons = document.getElementById("sweetButtons");

// ===============================
//  FUNCIÓN PARA MOSTRAR MODAL
// ===============================
function showModal(type, title, message, buttons = []) {
  modal.classList.remove("hidden");

  if (type === "error") sweetIcon.textContent = "⚠️";
  if (type === "success") sweetIcon.textContent = "✔️";

  sweetTitle.textContent = title;
  sweetMessage.textContent = message;

  sweetButtons.innerHTML = "";
  buttons.forEach(btn => {
    const b = document.createElement("button");
    b.textContent = btn.text;
    b.className = "btn primary";
    b.onclick = btn.action;
    sweetButtons.appendChild(b);
  });
}

// ===============================
//  VALIDAR EMAIL
// ===============================
function emailValido(email) {
  return /\S+@\S+\.\S+/.test(email);
}

// ===============================
//  LOGIN
// ===============================
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (email === "" || password === "") {
    return showModal("error", "Campos incompletos",
      "Por favor llena todos los campos.",
      [{ text: "OK", action: () => modal.classList.add("hidden") }]
    );
  }

  if (!emailValido(email)) {
    return showModal("error", "Correo inválido",
      "Verifica que el correo tenga un formato correcto.",
      [{ text: "Entendido", action: () => modal.classList.add("hidden") }]
    );
  }

  try {
    const res = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      return showModal("error", "Datos incorrectos",
        data.message || "Correo o contraseña incorrectos.",
        [{ text: "Reintentar", action: () => modal.classList.add("hidden") }]
      );
    }

    // ============================
    //  GUARDAR TOKEN DEL BACKEND
    // ============================
    localStorage.setItem("token", data.token);
    localStorage.setItem("rol", data.rol);

    console.log("TOKEN GUARDADO:", data.token);
    console.log("ROL GUARDADO:", data.rol);

    // REDIRECCIÓN SEGÚN ROL
    let destino = "cliente.html";
    if (data.rol === "admin") destino = "admin.html";

    showModal("success", "Bienvenido 🎉",
      "Has iniciado sesión correctamente.",
      [
        {
          text: "Continuar",
          action: () => window.location.href = destino
        }
      ]
    );

  } catch (error) {
    showModal("error", "Error con el servidor",
      "No se pudo establecer conexión.",
      [{ text: "Cerrar", action: () => modal.classList.add("hidden") }]
    );
  }
});
