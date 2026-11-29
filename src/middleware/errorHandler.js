// Middleware centralizado de manejo de errores. Express lo reconoce porque
// recibe 4 parametros (err, req, res, next) y se registra al final de config/app.js.
// Aqui se traducen los errores conocidos (de negocio o de PostgreSQL) a codigos HTTP.
// El cliente NUNCA recibe la traza, el SQL ni datos internos: el detalle queda en consola.
function errorHandler(err, req, res, next) {
  console.error('Error capturado:', err.message);

  // Errores de negocio lanzados por los services (ya traen su propio statusCode)
  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message, detalles: err.detalles || [] });
  }

  // Errores tipicos de PostgreSQL (codigos SQLSTATE)
  switch (err.code) {
    case '23505':
      // Violacion de llave unica o llave primaria duplicada
      return res.status(409).json({ error: 'El registro ya existe (valor duplicado)', detalles: [] });
    case '23503':
      // Violacion de llave foranea: al insertar/actualizar la referencia no existe (400);
      // al eliminar, el registro esta relacionado con otros datos (409)
      return res.status(res.locals?.borradoLogico ? 409 : 400).json({
        error: res.locals?.borradoLogico
          ? 'No se puede eliminar: el registro esta relacionado con otros datos'
          : 'La referencia indicada no existe (llave foranea invalida)',
        detalles: []
      });
    case '23514':
      // Violacion de una restriccion CHECK
      return res.status(400).json({ error: 'Uno de los valores no cumple las reglas del sistema', detalles: [] });
    case '28P01':
    case '28000':
      // Credenciales de base de datos incorrectas
      return res.status(500).json({ error: 'Error de configuracion de la base de datos', detalles: [] });
    default:
      // Cualquier otro error no controlado se responde como error interno
      return res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
  }
}

module.exports = errorHandler;
