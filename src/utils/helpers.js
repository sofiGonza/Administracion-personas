// Funciones auxiliares reutilizables en distintas capas de la aplicacion.

function respuestaError(mensaje, detalles = []) {
  return { error: mensaje, detalles };
}

function crearError(mensaje, statusCode = 500, detalles = []) {
  const error = new Error(mensaje);
  error.statusCode = statusCode;
  error.detalles = detalles;
  return error;
}

function registrarError(origen, error) {
  console.error(`[${origen}] ${error.message}`);
}

// Normaliza un correo: sin espacios y en minusculas (regla 8.3)
function normalizarCorreo(valor) {
  return typeof valor === 'string' ? valor.trim().toLowerCase() : valor;
}

module.exports = { respuestaError, crearError, registrarError, normalizarCorreo };
