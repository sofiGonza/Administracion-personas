// Middleware de autenticacion: verifica el JWT firmado por srv-autenticacion.
// GET /api/reportes/personas responde 401 si falta el encabezado, el token es
// falso o expiro (numeral 6.3).
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');

function extraerToken(req) {
  const encabezado = req.headers.authorization || '';
  const partes = encabezado.split(' ');
  if (partes.length !== 2 || partes[0] !== 'Bearer' || !partes[1]) {
    return null;
  }
  return partes[1];
}

function verificarToken(req, res, next) {
  try {
    const token = extraerToken(req);

    if (!token) {
      return res.status(401).json({ error: 'Token no proporcionado', detalles: [] });
    }

    const payload = jwt.verify(token, environment.jwt.secret, { algorithms: ['HS256'] });

    req.cuenta = {
      id: payload.sub,
      correo: payload.correo
    };
    // El token original se conserva para reenviarlo a gestion de personal
    req.token = token;

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalido o expirado', detalles: [] });
  }
}

module.exports = { verificarToken };
