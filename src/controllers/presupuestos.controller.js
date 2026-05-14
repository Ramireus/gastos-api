const Presupuesto = require('../models/Presupuesto');
const Gasto       = require('../models/Gasto');

/** GET /api/presupuestos */
const listar = async (req, res) => {
  try {
    const presupuestos = await Presupuesto.find();
    res.json(presupuestos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/** POST /api/presupuestos — crea o actualiza por categoría */
const guardar = async (req, res) => {
  try {
    const { categoria, limite, umbralAlerta } = req.body;
    if (!categoria || !limite) {
      return res.status(400).json({ error: 'categoria y limite son obligatorios' });
    }
    const presupuesto = await Presupuesto.findOneAndUpdate(
      { categoria },
      { categoria, limite, umbralAlerta: umbralAlerta || 80 },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(201).json(presupuesto);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

/**
 * GET /api/presupuestos/verificar
 * ─────────────────────────────────────────────────────────────
 * LÓGICA DE NEGOCIO PRINCIPAL que vive en el backend:
 * Calcula cuánto se gastó este mes por categoría,
 * compara vs el límite y retorna alertas.
 * La app Android NO hace estos cálculos — solo consulta aquí.
 * ─────────────────────────────────────────────────────────────
 */
const verificar = async (req, res) => {
  try {
    const presupuestos = await Presupuesto.find();
    const alertas = [];

    for (const p of presupuestos) {
      const inicioMes = new Date();
      inicioMes.setDate(1);
      inicioMes.setHours(0, 0, 0, 0);

      const gastos       = await Gasto.find({ categoria: p.categoria, fecha: { $gte: inicioMes } });
      const totalGastado = gastos.reduce((s, g) => s + g.valor, 0);
      const porcentaje   = p.limite > 0 ? (totalGastado / p.limite) * 100 : 0;

      alertas.push({
        categoria:    p.categoria,
        limite:       p.limite,
        gastado:      totalGastado,
        porcentaje:   Math.round(porcentaje),
        superaUmbral: porcentaje >= p.umbralAlerta,
        umbral:       p.umbralAlerta,
        disponible:   Math.max(0, p.limite - totalGastado)
      });
    }

    const enAlerta = alertas.filter(a => a.superaUmbral);
    res.json({ alertas, enAlerta, hayAlertas: enAlerta.length > 0 });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { listar, guardar, verificar };
