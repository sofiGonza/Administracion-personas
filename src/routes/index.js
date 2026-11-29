// Definicion de rutas del servicio de reportes.
// Exige token valido; el mismo JWT que firma srv-autenticacion.
const express = require('express');
const router = express.Router();
const reporteController = require('../controllers/reporteController');
const { verificarToken } = require('../middleware/authMiddleware');

router.get('/reportes/personas', verificarToken, reporteController.reportePersonas);

module.exports = router;
