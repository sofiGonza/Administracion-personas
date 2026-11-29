// Saneamiento y tipado estricto de los datos externos (igual que en srv-gestion).
const { crearError } = require('./helpers');

function limitarLongitud(texto, campo, max) {
  if (texto.length > max) {
    throw crearError(`El campo ${campo} no puede superar ${max} caracteres`, 400);
  }
  return texto;
}

function textoRequerido(valor, campo, max = 100) {
  if (typeof valor !== 'string' || valor.trim() === '') {
    throw crearError(`El campo ${campo} es obligatorio y debe ser texto`, 400);
  }
  return limitarLongitud(valor.trim(), campo, max);
}

function enteroPositivo(valor, campo) {
  const numero = typeof valor === 'string' && /^\d+$/.test(valor.trim()) ? Number(valor.trim()) : valor;
  if (!Number.isSafeInteger(numero) || numero < 1 || numero > Number.MAX_SAFE_INTEGER) {
    throw crearError(`El campo ${campo} debe ser un entero positivo`, 400);
  }
  return numero;
}

function exigir(valor, campo) {
  if (valor === null || valor === undefined) {
    throw crearError(`El campo ${campo} es obligatorio`, 400);
  }
  return valor;
}

module.exports = { textoRequerido, enteroPositivo, exigir };
