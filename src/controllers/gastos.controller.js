const Gasto = require('../models/Gasto');
const { validationResult } = require('express-validator');

/** GET /api/gastos */
const listar = async (req, res) => {
  try {
    const { limite = 50, pagina = 1, desde, hasta } = req.query;
    const filtro = {};
    if (desde || hasta) {
      filtro.fecha = {};
      if (desde) filtro.fecha.$gte = new Date(desde);
      if (hasta) filtro.fecha.$lte = new Date(hasta);
    }
    const gastos = await Gasto.find(filtro)
      .sort({ fecha: -1 })
      .limit(Number(limite))
      .skip((Number(pagina) - 1) * Number(limite));
    const total = await Gasto.countDocuments(filtro);
    res.json({ gastos, total, pagina: Number(pagina), limite: Number(limite) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/** GET /api/gastos/:id */
const obtener = async (req, res) => {
  try {
    const gasto = await Gasto.findById(req.params.id);
    if (!gasto) return res.status(404).json({ error: 'Gasto no encontrado' });
    res.json(gasto);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/** GET /api/gastos/categoria/:categoria */
const porCategoria = async (req, res) => {
  try {
    const gastos = await Gasto.find({ categoria: req.params.categoria }).sort({ fecha: -1 });
    const total  = gastos.reduce((s, g) => s + g.valor, 0);
    res.json({ categoria: req.params.categoria, gastos, total });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/** POST /api/gastos */
const crear = async (req, res) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) return res.status(400).json({ errores: errores.array() });
  try {
    const gasto = new Gasto(req.body);
    await gasto.save();
    res.status(201).json(gasto);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

/** PUT /api/gastos/:id */
const actualizar = async (req, res) => {
  try {
    const gasto = await Gasto.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!gasto) return res.status(404).json({ error: 'Gasto no encontrado' });
    res.json(gasto);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

/** DELETE /api/gastos/:id */
const eliminar = async (req, res) => {
  try {
    const gasto = await Gasto.findByIdAndDelete(req.params.id);
    if (!gasto) return res.status(404).json({ error: 'Gasto no encontrado' });
    res.json({ mensaje: 'Gasto eliminado correctamente', id: req.params.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { listar, obtener, porCategoria, crear, actualizar, eliminar };
