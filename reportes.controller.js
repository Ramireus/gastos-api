const Gasto = require('../models/Gasto');

/** GET /api/reportes/mensual */
const mensual = async (req, res) => {
  try {
    const inicioMes = new Date();
    inicioMes.setDate(1); inicioMes.setHours(0, 0, 0, 0);

    const gastos     = await Gasto.find({ fecha: { $gte: inicioMes } });
    const total      = gastos.reduce((s, g) => s + g.valor, 0);
    const cantidad   = gastos.length;
    const mayorGasto = [...gastos].sort((a, b) => b.valor - a.valor)[0] || null;

    res.json({
      mes:      inicioMes.toISOString().slice(0, 7),
      total,
      cantidad,
      promedio: cantidad > 0 ? Math.round(total / cantidad) : 0,
      mayorGasto
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/** GET /api/reportes/categorias — usa aggregate de MongoDB */
const porCategorias = async (req, res) => {
  try {
    const resultado = await Gasto.aggregate([
      { $group: {
          _id:      '$categoria',
          total:    { $sum: '$valor' },
          cantidad: { $sum: 1 },
          promedio: { $avg: '$valor' }
      }},
      { $sort: { total: -1 } }
    ]);
    const categorias = resultado.map(r => ({
      categoria: r._id,
      total:     r.total,
      cantidad:  r.cantidad,
      promedio:  Math.round(r.promedio)
    }));
    res.json({
      categorias,
      totalGeneral: categorias.reduce((s, c) => s + c.total, 0)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { mensual, porCategorias };
