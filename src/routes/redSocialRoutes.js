// Definicion de rutas para el recurso /api/redes-sociales.
// Todas exigen un token valido (verificarToken).
const express = require('express');
const router = express.Router();
const redSocialController = require('../controllers/redSocialController');
const { verificarToken } = require('../middleware/authMiddleware');
const { validarCon, validarIdParams } = require('../middleware/validateInput');
const { validarRedSocial } = require('../utils/validators');

router.use(verificarToken);

router.get('/', redSocialController.listar);
router.post('/', validarCon(validarRedSocial), redSocialController.crear);
router.put('/:id', validarIdParams(['id']), validarCon(validarRedSocial), redSocialController.actualizar);
router.delete('/:id', validarIdParams(['id']), redSocialController.eliminar);

module.exports = router;
