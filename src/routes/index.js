// Definicion de rutas del microservicio de autenticacion (numeral 4.4).
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validarCon } = require('../middleware/validateInput');
const {
  validarRegistro,
  validarLogin,
  validarVerificacionCodigo,
  validarReenvio,
  validarIntercambioCodigo
} = require('../utils/validators');

// --- Correo ---
router.post('/auth/registro', validarCon(validarRegistro), authController.registrar);
router.post('/auth/verificar', validarCon(validarVerificacionCodigo), authController.verificar);
router.get('/auth/verificar', authController.verificarEnlace);
router.post('/auth/reenviar-verificacion', validarCon(validarReenvio), authController.reenviarVerificacion);
router.post('/auth/login', validarCon(validarLogin), authController.login);
router.get('/auth/perfil', authController.perfil);

// --- OAuth 2.0 ---
router.get('/auth/google', authController.iniciarGoogle);
router.get('/auth/google/callback', authController.callbackGoogle);
router.get('/auth/facebook', authController.iniciarFacebook);
router.get('/auth/facebook/callback', authController.callbackFacebook);
router.get('/auth/oauth/resultado', authController.resultadoOAuth);
router.post('/auth/oauth/token', validarCon(validarIntercambioCodigo), authController.tokenOAuth);

module.exports = router;
