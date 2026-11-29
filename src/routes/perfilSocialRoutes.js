// Definicion de rutas para el recurso /api/perfiles-sociales.
// Todas exigen un token valido (verificarToken).
const express = require('express');
const router = express.Router();
const perfilSocialController = require('../controllers/perfilSocialController');
const { verificarToken } = require('../middleware/authMiddleware');
const { validarCon, validarIdParams } = require('../middleware/validateInput');
const { validarPerfilSocial } = require('../utils/validators');

router.use(verificarToken);

router.get('/', perfilSocialController.listar);
// La consulta por persona va antes de las rutas con llave compuesta
router.get('/persona/:personaId', validarIdParams(['personaId']), perfilSocialController.listarPorPersona);
router.post('/', validarCon(validarPerfilSocial), perfilSocialController.crear);
router.put(
  '/:redSocialId/:personaId',
  validarIdParams(['redSocialId', 'personaId']),
  perfilSocialController.actualizar
);
router.delete('/:redSocialId/:personaId', validarIdParams(['redSocialId', 'personaId']), perfilSocialController.eliminar);

module.exports = router;
