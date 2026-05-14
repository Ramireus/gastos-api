const mongoose = require('mongoose');

/**
 * Esquema Presupuesto — MongoDB Atlas
 * Define el límite mensual por categoría.
 */
const PresupuestoSchema = new mongoose.Schema({
  categoria: {
    type: String,
    required: true,
    enum: ['Comida', 'Transporte', 'Ocio', 'Salud', 'Otros'],
    unique: true
  },
  limite: {
    type: Number,
    required: [true, 'El límite es obligatorio'],
    min: [1000, 'Mínimo 1000 COP']
  },
  umbralAlerta: { type: Number, default: 80, min: 50, max: 95 },
  usuarioId: { type: String, default: 'default' }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('Presupuesto', PresupuestoSchema);
