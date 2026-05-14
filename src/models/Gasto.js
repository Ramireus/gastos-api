const mongoose = require('mongoose');

/**
 * Esquema Gasto — MongoDB Atlas
 * Colección: gastos
 */
const GastoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true,
    maxlength: [100, 'Máximo 100 caracteres']
  },
  valor: {
    type: Number,
    required: [true, 'El valor es obligatorio'],
    min: [1, 'El valor debe ser mayor a 0']
  },
  categoria: {
    type: String,
    required: [true, 'La categoría es obligatoria'],
    enum: {
      values: ['Comida', 'Transporte', 'Ocio', 'Salud', 'Otros'],
      message: '{VALUE} no es categoría válida'
    }
  },
  fecha: { type: Date, default: Date.now },
  usuarioId: { type: String, default: 'default' }
}, { timestamps: true, versionKey: false });

GastoSchema.index({ categoria: 1, fecha: -1 });

module.exports = mongoose.model('Gasto', GastoSchema);
