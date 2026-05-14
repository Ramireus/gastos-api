const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');
const helmet  = require('helmet');

const app = express();

// Middlewares de seguridad y utilidad
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Rutas
app.use('/api/gastos',       require('./routes/gastos.routes'));
app.use('/api/presupuestos', require('./routes/presupuestos.routes'));
app.use('/api/reportes',     require('./routes/reportes.routes'));

// Health check
app.get('/health', (req, res) =>
  res.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() })
);

// Documentación en texto
app.get('/api/docs', (req, res) => res.json({
  nombre: 'Gastos API v1.0 — Sprint 4',
  descripcion: 'API REST con lógica de negocio para Control de Gastos App',
  endpoints: {
    'GET    /api/gastos':                 'Listar gastos paginados',
    'POST   /api/gastos':                 'Crear gasto {nombre, valor, categoria}',
    'GET    /api/gastos/:id':             'Obtener gasto por ID',
    'PUT    /api/gastos/:id':             'Actualizar gasto',
    'DELETE /api/gastos/:id':             'Eliminar gasto',
    'GET    /api/gastos/categoria/:cat':  'Gastos filtrados por categoría',
    'GET    /api/presupuestos':           'Listar presupuestos',
    'POST   /api/presupuestos':           'Crear/actualizar {categoria, limite, umbralAlerta}',
    'GET    /api/presupuestos/verificar': '⭐ Verificar umbrales — lógica de negocio',
    'GET    /api/reportes/mensual':       'Resumen del mes actual',
    'GET    /api/reportes/categorias':    'Gasto agrupado por categoría (aggregate)'
  }
}));

// Error 404
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Error global
app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

module.exports = app;
