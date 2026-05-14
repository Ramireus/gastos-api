const express = require('express');
const ctrl    = require('../controllers/reportes.controller');
const router  = express.Router();
router.get('/mensual',    ctrl.mensual);
router.get('/categorias', ctrl.porCategorias);
module.exports = router;
