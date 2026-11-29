// ============================================================
// PATRON FACTORY METHOD: segun el tipo de reporte pedido se crea el
// generador correspondiente. Hoy existe "personas"; agregar otro
// reporte solo requiere una nueva clase y una entrada en el registro,
// sin cambiar el codigo que decide cual usar.
// ============================================================
const GeneradorPdfPersonas = require('./GeneradorPdfPersonas');

const GENERADORES = {
  personas: GeneradorPdfPersonas
};

function crearGenerador(tipo) {
  const ClaseGenerador = GENERADORES[tipo];
  if (!ClaseGenerador) {
    const { crearError } = require('../utils/helpers');
    throw crearError(`Tipo de reporte no soportado: ${tipo}`, 400);
  }
  return new ClaseGenerador();
}

module.exports = { crearGenerador, GENERADORES };
