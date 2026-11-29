// Funciones auxiliares reutilizables en distintas capas de la aplicacion.

// Construye una respuesta de error estandar: { error: mensaje, detalles: [...] }
function respuestaError(mensaje, detalles = []) {
  return { error: mensaje, detalles };
}

// Crea un Error "de negocio" con un codigo HTTP asociado, para que el
// middleware errorHandler sepa con que status code debe responder.
function crearError(mensaje, statusCode = 500, detalles = []) {
  const error = new Error(mensaje);
  error.statusCode = statusCode;
  error.detalles = detalles;
  return error;
}

// Deja en consola en que operacion fallo un service. No modifica el error: quien lo
// llama lo relanza y el errorHandler decide la respuesta HTTP.
function registrarError(origen, error) {
  console.error(`[${origen}] ${error.message}`);
}

// Normaliza un correo: sin espacios y en minusculas (regla del numeral 8.3)
function normalizarCorreo(valor) {
  return typeof valor === 'string' ? valor.trim().toLowerCase() : valor;
}

module.exports = { respuestaError, crearError, registrarError, normalizarCorreo };
