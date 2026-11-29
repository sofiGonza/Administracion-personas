// Middleware centralizado de manejo de errores. Traduce los errores conocidos
// (de negocio o de PostgreSQL) a codigos HTTP. El cliente nunca recibe la traza,
// el SQL ni datos internos; el detalle se registra en el servidor (numeral 8.5).
function errorHandler(err, req, res, next) {
  console.error('Error capturado:', err.message);

  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message, detalles: err.detalles || [] });
  }

  switch (err.code) {
    case '23505':
      // Correo duplicado (llave unica de authentication.cuenta)
      return res.status(409).json({ error: 'El correo ya esta registrado', detalles: [] });
    case '23503':
      return res.status(400).json({ error: 'La referencia indicada no existe (llave foranea invalida)', detalles: [] });
    default:
      return res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
  }
}

module.exports = errorHandler;
