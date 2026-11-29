// Agrupa todas las rutas de la API bajo un unico router.
// config/app.js monta este router con el prefijo /api.
const express = require('express');
const router = express.Router();

const personaRoutes = require('./personaRoutes');
const telefonoRoutes = require('./telefonoRoutes');
const redSocialRoutes = require('./redSocialRoutes');
const perfilSocialRoutes = require('./perfilSocialRoutes');

// El numeral 6 pide mantener las rutas de la clase 11: se conservan los nombres
// de recurso /usuarios, /telefonos, /redes-sociales y /perfiles-sociales.
router.use('/usuarios', personaRoutes);
router.use('/telefonos', telefonoRoutes);
router.use('/redes-sociales', redSocialRoutes);
router.use('/perfiles-sociales', perfilSocialRoutes);

module.exports = router;
