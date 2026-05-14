// presupuestos.routes.js
const express = require('express');
const ctrl    = require('../controllers/presupuestos.controller');
const router  = express.Router();
router.get('/',          ctrl.listar);
router.get('/verificar', ctrl.verificar);
router.post('/',         ctrl.guardar);
module.exports = router;
