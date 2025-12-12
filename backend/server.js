// server.js
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import ventasRoutes from './routes/ventasRoutes.js';
import categoriasRoutes from './routes/categoriasRoutes.js';

dotenv.config();

const app = express();

// 📍 Obtener __dirname usando ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =========================
// Middlewares
// =========================
app.use(cors());               // Habilitar CORS
app.use(express.json());       // Leer JSON

// =========================
// Rutas API
// =========================
app.use('/api/auth', authRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/categorias', categoriasRoutes);

// =========================
// Servir frontend
// =========================
app.use(express.static(path.join(__dirname, '../frontend')));

// Ruta raíz que muestra el HTML principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/pages/index.html'));
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// =========================
// Iniciar servidor
// =========================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});
