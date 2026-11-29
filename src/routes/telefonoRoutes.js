// Definicion de rutas para el recurso /api/telefonos.
// Todas exigen un token valido (verificarToken).
const express = require('express');
const router = express.Router();
const telefonoController = require('../controllers/telefonoController');
const { verificarToken } = require('../middleware/authMiddleware');
const { validarCon, validarIdParams } = require('../middleware/validateInput');
const { validarTelefono } = require('../utils/validators');

router.use(verificarToken);

router.get('/', telefonoController.listar);
// La consulta por persona va antes de /:id para que no la capture esa ruta
router.get('/persona/:personaId', validarIdParams(['personaId']), telefonoController.listarPorPersona);
router.post('/', validarCon(validarTelefono), telefonoController.crear);
router.put('/:id', validarIdParams(['id']), validarCon(validarTelefono), telefonoController.actualizar);
router.delete('/:id', validarIdParams(['id']), telefonoController.eliminar);

module.exports = router;
