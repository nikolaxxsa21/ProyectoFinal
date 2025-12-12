import { 
  createSaleTransaction, 
  getAllSales, 
  getSaleByIdModel, 
  getSalesByClient 
} from '../models/ventasModel.js';

// =====================================================
// POST /api/ventas (Cliente)
export const createSale = async (req, res) => {
  const clienteId = req.user.id;
  const { items, metodo_pago, envio } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'El carrito está vacío' });
  }

  try {
    const ventaId = await createSaleTransaction(
      clienteId,
      items,
      metodo_pago || 'efectivo',
      clienteId,
      envio || {}
    );

    res.status(201).json({ message: 'Venta registrada correctamente', ventaId });

  } catch (err) {
    res.status(400).json({ message: err.message || 'Error al crear la venta' });
  }
};

// =====================================================
// POST /api/ventas/admin (Admin)
export const createSaleByAdmin = async (req, res) => {
  const creadoPor = req.user.id;
  const { cliente_id, items, metodo_pago, envio } = req.body;

  if (!cliente_id) return res.status(400).json({ message: 'cliente_id es requerido' });
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'La venta necesita al menos un producto' });
  }

  try {
    const ventaId = await createSaleTransaction(
      cliente_id,
      items,
      metodo_pago || 'efectivo',
      creadoPor,
      envio || {}
    );

    res.status(201).json({ message: 'Venta registrada por admin', ventaId });

  } catch (err) {
    res.status(400).json({ message: err.message || 'Error al crear la venta' });
  }
};

// =====================================================
// GET /api/ventas (Admin o Cliente)
export const getSales = async (req, res) => {
  try {
    if (!req.user || !req.user.id) return res.json([]);

    const rol = req.user.rol; // 🔥 CORREGIDO

    if (rol === 'admin') {
      const ventas = await getAllSales();
      return res.json(Array.isArray(ventas) ? ventas : []);
    }

    // Cliente normal → solo sus ventas
    const ventas = await getSalesByClient(req.user.id);
    return res.json(Array.isArray(ventas) ? ventas : []);

  } catch (err) {
    console.error("ERROR en getSales:", err);
    return res.json([]);
  }
};

// =====================================================
// GET /api/ventas/:id (Admin o Propietario)
export const getSaleById = async (req, res) => {
  const ventaId = req.params.id;

  try {
    const venta = await getSaleByIdModel(ventaId);
    if (!venta) return res.status(404).json({ message: 'Venta no encontrada' });

    const rol = req.user.rol; // 🔥 CORREGIDO

    if (rol !== 'admin' && venta.cliente_id !== req.user.id) {
      return res.status(403).json({ message: 'Acceso denegado' });
    }

    res.json(venta);

  } catch (err) {
    console.error("ERROR en getSaleById:", err);
    res.status(500).json({ message: 'Error al obtener venta' });
  }
};
