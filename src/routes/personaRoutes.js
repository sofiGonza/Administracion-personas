// Definicion de rutas para el recurso /api/usuarios (personas).
// Todas exigen un token valido (verificarToken).
const express = require('express');
const router = express.Router();
const personaController = require('../controllers/personaController');
const { verificarToken } = require('../middleware/authMiddleware');
const { validarCon, validarIdParams } = require('../middleware/validateInput');
const { validarPersona } = require('../utils/validators');

router.use(verificarToken);

// Ruta especial para srv-reportes: datos consolidados (debe ir antes de /:id)
router.get('/reporte-datos', personaController.datosReporte);

router.get('/', personaController.listar);
router.get('/:id', validarIdParams(['id']), personaController.obtener);
router.post('/', validarCon(validarPersona), personaController.crear);
router.put('/:id', validarIdParams(['id']), validarCon(validarPersona), personaController.actualizar);
router.delete('/:id', validarIdParams(['id']), personaController.eliminar);

module.exports = router;
