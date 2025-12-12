// backend/controllers/categoriasController.js
import { getAllCategorias } from '../models/categoriaModel.js';

export async function getCategorias(req, res) {
  try {
    const categorias = await getAllCategorias();
    res.json(categorias);
  } catch (err) {
    console.error('Error obteniendo categorías:', err);
    res.status(500).json({ error: 'Error al obtener categorías' });
  }
}
