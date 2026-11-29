// Middleware centralizado de manejo de errores del servicio de reportes.
// El cliente nunca recibe la traza ni datos internos; el detalle queda en consola.
function errorHandler(err, req, res, next) {
  console.error('Error capturado:', err.message);

  if (res.headersSent) {
    // El PDF ya empezo a salir: no se puede enviar un JSON. Se corta la respuesta.
    return res.end();
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message, detalles: err.detalles || [] });
  }

  return res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
}

module.exports = errorHandler;
