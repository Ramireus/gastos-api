const express  = require('express');
const { body } = require('express-validator');
const ctrl     = require('../controllers/gastos.controller');
const router   = express.Router();

const validar = [
  body('nombre').notEmpty().withMessage('El nombre es obligatorio').trim(),
  body('valor').isFloat({ min: 1 }).withMessage('El valor debe ser mayor a 0'),
  body('categoria').isIn(['Comida','Transporte','Ocio','Salud','Otros'])
    .withMessage('Categoría inválida')
];

router.get('/',                     ctrl.listar);
router.get('/categoria/:categoria', ctrl.porCategoria);
router.get('/:id',                  ctrl.obtener);
router.post('/',    validar,        ctrl.crear);
router.put('/:id',                  ctrl.actualizar);
router.delete('/:id',               ctrl.eliminar);

module.exports = router;
