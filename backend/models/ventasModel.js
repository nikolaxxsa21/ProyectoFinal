import { pool } from '../config/db.js';

// =====================================================
//       CREAR VENTA (con datos de envío del cliente)
// =====================================================
export const createSaleTransaction = async (
  clienteId,
  items,
  metodoPago,
  creadoPor,
  envio = {}
) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    let total = 0;
    const cache = new Map();

    // VALIDAR Y CALCULAR TOTAL
    for (const it of items) {
      const prodId = Number(it.product_id);
      const cantidad = Number(it.cantidad);

      if (!prodId || !Number.isInteger(cantidad) || cantidad <= 0) {
        throw new Error('Datos de item inválidos');
      }

      const [rows] = await connection.query(
        'SELECT id, stock, precio_venta FROM products WHERE id = ? FOR UPDATE',
        [prodId]
      );

      if (rows.length === 0) {
        throw new Error(`Producto ${prodId} no encontrado`);
      }

      const p = rows[0];

      if (p.stock < cantidad) {
        throw new Error(`Stock insuficiente para el producto id ${prodId}`);
      }

      cache.set(prodId, {
        precio_venta: Number(p.precio_venta),
        stock: p.stock
      });

      total += Number(p.precio_venta) * cantidad;
    }

    // INSERTAR VENTA (AGREGAMOS DATOS DE ENVÍO)
    const [ventaResult] = await connection.query(
      `INSERT INTO ventas (
        cliente_id, total, metodo_pago, creado_por,
        nombre_envio, direccion_envio, ciudad_envio,
        telefono_envio, email_envio, notas_envio
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        clienteId,
        total.toFixed(2),
        metodoPago,
        creadoPor,
        envio.nombre || null,
        envio.direccion || null,
        envio.ciudad || null,
        envio.telefono || null,
        envio.email || null,
        envio.notas || null
      ]
    );

    const ventaId = ventaResult.insertId;

    // INSERT DETALLE Y ACTUALIZAR STOCK
    for (const it of items) {
      const prodId = Number(it.product_id);
      const cantidad = Number(it.cantidad);
      const precio_unitario = cache.get(prodId).precio_venta;
      const subtotal = precio_unitario * cantidad;

      await connection.query(
        `INSERT INTO detalle_ventas
         (venta_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [
          ventaId,
          prodId,
          cantidad,
          precio_unitario.toFixed(2),
          subtotal.toFixed(2)
        ]
      );

      await connection.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [cantidad, prodId]
      );
    }

    await connection.commit();
    return ventaId;

  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

// =====================================================
//              OBTENER TODAS LAS VENTAS (ADMIN)
// =====================================================
export const getAllSales = async () => {
  const [rows] = await pool.query(
    `SELECT 
        v.id,
        v.cliente_id,
        u.name AS cliente_nombre,
        v.total,
        v.metodo_pago,
        v.fecha,
        v.creado_por,
        c.name AS creado_por_nombre,
        v.nombre_envio,
        v.direccion_envio,
        v.ciudad_envio,
        v.telefono_envio,
        v.email_envio,
        v.notas_envio
     FROM ventas v
     LEFT JOIN users u ON v.cliente_id = u.id
     LEFT JOIN users c ON v.creado_por = c.id
     ORDER BY v.fecha DESC`
  );

  return rows;
};

// =====================================================
//         OBTENER VENTAS DE UN CLIENTE
// =====================================================
export const getSalesByClient = async (clienteId) => {
  const [rows] = await pool.query(
    `SELECT 
        v.id,
        v.cliente_id,
        u.name AS cliente_nombre,
        v.total,
        v.metodo_pago,
        v.fecha,
        v.creado_por,
        c.name AS creado_por_nombre,
        v.nombre_envio,
        v.direccion_envio,
        v.ciudad_envio,
        v.telefono_envio,
        v.email_envio,
        v.notas_envio
     FROM ventas v
     LEFT JOIN users u ON v.cliente_id = u.id
     LEFT JOIN users c ON v.creado_por = c.id
     WHERE v.cliente_id = ?
     ORDER BY v.fecha DESC`,
    [clienteId]
  );

  return rows;
};

// =====================================================
//     OBTENER UNA VENTA CON DETALLE COMPLETO
// =====================================================
export const getSaleByIdModel = async (ventaId) => {
  const [[venta]] = await pool.query(
    `SELECT 
        v.id,
        v.cliente_id,
        u.name AS cliente_nombre,
        v.total,
        v.metodo_pago,
        v.fecha,
        v.creado_por,
        c.name AS creado_por_nombre,
        v.nombre_envio,
        v.direccion_envio,
        v.ciudad_envio,
        v.telefono_envio,
        v.email_envio,
        v.notas_envio
     FROM ventas v
     LEFT JOIN users u ON v.cliente_id = u.id
     LEFT JOIN users c ON v.creado_por = c.id
     WHERE v.id = ?`,
    [ventaId]
  );

  if (!venta) return null;

  const [detalle] = await pool.query(
    `SELECT 
        dv.id,
        dv.producto_id,
        p.producto AS producto_nombre,
        dv.cantidad,
        dv.precio_unitario,
        dv.subtotal
     FROM detalle_ventas dv
     JOIN products p ON dv.producto_id = p.id
     WHERE dv.venta_id = ?`,
    [ventaId]
  );

  return { ...venta, detalle };
};
