import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  updateProduct
} from "../models/productModel.js";

// Listar todos los productos con categoría
export const listarProductos = async (req, res) => {
  try {
    const productos = await getAllProducts();
    res.json(productos);
  } catch (error) {
    console.error("Error listando productos:", error);
    res.status(500).json({ error: "Error al obtener productos" });
  }
};

// Obtener un producto por id con categoría
export const obtenerProducto = async (req, res) => {
  try {
    const producto = await getProductById(req.params.id);
    if (!producto)
      return res.status(404).json({ message: "Producto no encontrado" });

    res.json(producto);
  } catch (error) {
    console.error("Error obteniendo producto:", error);
    res.status(500).json({ error: "Error al obtener producto" });
  }
};

// Crear producto con categoría
export const crearProducto = async (req, res) => {
  try {
    console.log("Body recibido:", req.body); // para depuración
    const nuevoId = await createProduct(req.body);

    res.json({ message: "Producto creado correctamente", id: nuevoId });
  } catch (error) {
    console.error("Error creando producto:", error);
    res.status(500).json({ error: "Error al crear producto" });
  }
};

// Editar producto con categoría
export const editarProducto = async (req, res) => {
  try {
    console.log("Body recibido para actualizar:", req.body); // depuración
    const actualizado = await updateProduct(req.params.id, req.body);

    if (actualizado === 0)
      return res.status(404).json({ message: "Producto no encontrado" });

    res.json({ message: "Producto actualizado correctamente" });
  } catch (error) {
    console.error("Error actualizando producto:", error);
    res.status(500).json({ error: "Error al actualizar producto" });
  }
};

// Eliminar producto
export const eliminarProducto = async (req, res) => {
  try {
    const eliminado = await deleteProduct(req.params.id);

    if (eliminado === 0)
      return res.status(404).json({ message: "Producto no encontrado" });

    res.json({ message: "Producto eliminado correctamente" });
  } catch (error) {
    console.error("Error eliminando producto:", error);
    res.status(500).json({ error: "Error al eliminar producto" });
  }
};
