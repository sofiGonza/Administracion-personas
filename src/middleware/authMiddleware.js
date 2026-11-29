// Middleware de autenticacion: verifica el JWT firmado por srv-autenticacion.
// Todas las rutas de este servicio exigen un token valido (numeral C4).
// Responde 401 si falta el encabezado, el token es falso o expiro.
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');

function extraerToken(req) {
  const encabezado = req.headers.authorization || '';
  // Formato esperado: "Bearer <token>"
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

    // Datos minimos de la cuenta disponibles para los controladores
    req.cuenta = {
      id: payload.sub,
      correo: payload.correo
    };

    next();
  } catch (error) {
    // Token falso, mal firmado o expirado: mismo mensaje para no dar pistas
    return res.status(401).json({ error: 'Token invalido o expirado', detalles: [] });
  }
}

module.exports = { verificarToken };
