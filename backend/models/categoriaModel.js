// backend/models/categoriaModel.js
import { pool } from '../config/db.js';

export async function getAllCategorias() {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM categorias ORDER BY nombre'
    );
    return rows;
  } catch (err) {
    throw err;
  }
}
