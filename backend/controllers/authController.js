import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

import {
  createUser,
  deleteUser,
  findUserByEmail,
  getAllUsers,
  updateUser
} from '../models/userModel.js';

dotenv.config();

// ================================
// 📌 Listar usuarios
// ================================
export async function getUsers(req, res) {
  try {
    const users = await getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
}

// ================================
// 📌 Eliminar usuario
// ================================
export async function removeUser(req, res) {
  try {
    const { id } = req.params;
    await deleteUser(id);

    res.json({ message: 'Usuario eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar usuario' });
  }
}

// ================================
// 📌 Editar usuario
// ================================
export async function editUser(req, res) {
  try {
    const { id } = req.params;
    const { name, email, rol } = req.body;

    await updateUser(id, name, email, rol);

    res.json({ message: 'Usuario actualizado correctamente' });
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
}

// ================================
// 📌 Registro de usuario (POST /api/register)
// ================================
export const register = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // Verificar si el usuario ya existe
    const user = await findUserByEmail(email);
    if (user) {
      return res.status(400).json({ message: 'El correo ya está registrado' });
    }

    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario con rol por defecto "cliente"
    const userId = await createUser(name, email, hashedPassword);

    res.status(201).json({
      message: 'Usuario registrado con éxito',
      userId
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error al registrar el usuario',
      error: error.message
    });
  }
};

// ================================
// 📌 Login de usuario (POST /api/login)
// ================================
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Buscar usuario
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    // Comparar contraseña
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    // Generar token JWT
    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
        rol: user.rol
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Respuesta correcta
    res.json({
      message: 'Login exitoso',
      token,
      rol: user.rol
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error al iniciar sesión',
      error: error.message
    });
  }
};
