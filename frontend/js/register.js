// ==============================
// SWEET MODALES PERSONALIZADOS
// ==============================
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

function sweetSuccess(msg, cb = null) {
  sweetModal({
    icon: "✔",
    title: "Éxito",
    message: msg,
    buttons: [{ text: "OK", onClick: cb }]
  });
}

// ==============================
// VALIDACIONES DE REGISTRO
// ==============================
document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  // VALIDACIONES
  if (name === "") return sweetError("Debes ingresar tu <b>nombre completo</b>.");
  if (name.split(" ").length < 2)
    return sweetError("Debe incluir <b>nombre y apellido</b>.");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email))
    return sweetError("Ingresa un <b>correo electrónico válido</b>.");

  if (!password || !confirmPassword)
    return sweetError("Debes ingresar la <b>contraseña</b>.");

  if (password !== confirmPassword)
    return sweetError("Las contraseñas <b>no coinciden</b>.");

  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{6,}$/;

  if (!passwordRegex.test(password)) {
    return sweetError(`
      La contraseña debe contener:<br>
      ✔ Mínimo <b>6 caracteres</b><br>
      ✔ Una <b>mayúscula</b><br>
      ✔ Una <b>minúscula</b><br>
      ✔ Un <b>carácter especial</b>
    `);
  }

  // ==============================
  // ENVÍO AL BACKEND (RUTA CORRECTA)
  // ==============================
  try {
    const response = await fetch("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      return sweetError(data.message || "Error al registrar.");
    }

    // Registro exitoso
    sweetSuccess("Usuario registrado correctamente 🎉", () => {
      window.location.href = "login.html";
    });

    document.getElementById("registerForm").reset();

  } catch (error) {
    sweetError("Error de conexión con el servidor.");
  }
});
