import { pool } from "../config/db.js";

// ===============================
//  GET ALL PRODUCTS
// ===============================
export const getAllProducts = async () => {
  const [rows] = await pool.query(`
    SELECT 
      p.id,
      p.producto,
      p.descripcion,
      p.precio_compra,
      p.precio_venta,
      p.stock,
      p.imagen_url,
      p.fecha_compra,
      c.id AS categoria_id,
      c.nombre AS categoria_nombre
    FROM products p
    LEFT JOIN categorias c ON p.categoria_id = c.id
    ORDER BY p.id DESC
  `);

  return rows.map(r => ({
    id: r.id,
    producto: r.producto,
    descripcion: r.descripcion,
    precio_compra: r.precio_compra,
    precio_venta: r.precio_venta,
    stock: r.stock,
    imagen_url: r.imagen_url,
    fecha_compra: r.fecha_compra,
    categoria: r.categoria_id ? { 
      id: r.categoria_id, 
      nombre: r.categoria_nombre 
    } : null
  }));
};

// ===============================
//  GET PRODUCT BY ID
// ===============================
export const getProductById = async (id) => {
  const [rows] = await pool.query(`
    SELECT 
      p.id,
      p.producto,
      p.descripcion,
      p.precio_compra,
      p.precio_venta,
      p.stock,
      p.imagen_url,
      p.fecha_compra,
      c.id AS categoria_id,
      c.nombre AS categoria_nombre
    FROM products p
    LEFT JOIN categorias c ON p.categoria_id = c.id
    WHERE p.id = ?
  `, [id]);

  const r = rows[0];
  if (!r) return null;

  return {
    id: r.id,
    producto: r.producto,
    descripcion: r.descripcion,
    precio_compra: r.precio_compra,
    precio_venta: r.precio_venta,
    stock: r.stock,
    imagen_url: r.imagen_url,
    fecha_compra: r.fecha_compra,
    categoria: r.categoria_id ? { 
      id: r.categoria_id, 
      nombre: r.categoria_nombre 
    } : null
  };
};

// ===============================
//  CREATE PRODUCT
// ===============================
export const createProduct = async (data) => {
  const {
    producto,
    descripcion,
    precio_compra,
    precio_venta,
    stock,
    imagen_url,
    fecha_compra,
    categoria_id
  } = data;

  const [result] = await pool.query(
    `INSERT INTO products 
      (producto, descripcion, precio_compra, precio_venta, stock, imagen_url, fecha_compra, categoria_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      producto,
      descripcion,
      precio_compra,
      precio_venta,
      stock,
      imagen_url,
      fecha_compra,
      categoria_id || null
    ]
  );

  return result.insertId;
};

// ===============================
//  UPDATE PRODUCT
// ===============================
export const updateProduct = async (id, data) => {
  const {
    producto,
    descripcion,
    precio_compra,
    precio_venta,
    stock,
    imagen_url,
    fecha_compra,
    categoria_id
  } = data;

  const [result] = await pool.query(
    `UPDATE products SET 
      producto=?, 
      descripcion=?, 
      precio_compra=?, 
      precio_venta=?, 
      stock=?, 
      imagen_url=?, 
      fecha_compra=?, 
      categoria_id=?
     WHERE id=?`,
    [
      producto,
      descripcion,
      precio_compra,
      precio_venta,
      stock,
      imagen_url,
      fecha_compra,
      categoria_id || null,
      id
    ]
  );

  return result.affectedRows;
};

// ===============================
//  DELETE PRODUCT
// ===============================
export const deleteProduct = async (id) => {
  const [result] = await pool.query(
    "DELETE FROM products WHERE id = ?",
    [id]
  );
  return result.affectedRows;
};
