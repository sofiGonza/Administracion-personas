// Seguridad: hash de contraseñas y de codigos, y generacion de tokens aleatorios.
// La contraseña NUNCA se guarda en texto plano. Se usa crypto.scrypt (recomendado por
// el numeral 4.1) con sal aleatoria por cuenta: scrypt(password, sal) -> hash.
// Los codigos de verificacion y de OAuth se guardan como SHA-256, porque el valor
// en texto plano solo debe conocerlo quien lo recibio.
const crypto = require('crypto');

const LONGITUD_CLAVE = 64;
const LONGITUD_SAL = 16;

// Hashea una contraseña con scrypt y una sal aleatoria.
// Devuelve "sal:hash" en hexadecimal (la sal viaja junto al hash).
function hashearPassword(password) {
  const sal = crypto.randomBytes(LONGITUD_SAL).toString('hex');
  const hash = crypto.scryptSync(password, sal, LONGITUD_CLAVE).toString('hex');
  return `${sal}:${hash}`;
}

// Verifica una contraseña contra el "sal:hash" guardado.
// Compara en tiempo constante para evitar ataques de cronometraje.
function verificarPassword(password, guardado) {
  if (typeof guardado !== 'string' || !guardado.includes(':')) {
    return false;
  }
  const [sal, hash] = guardado.split(':');
  const calculado = crypto.scryptSync(password, sal, LONGITUD_CLAVE).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(calculado, 'hex'));
}

// SHA-256 de un valor (codigos de verificacion y de OAuth, state)
function hashSha256(valor) {
  return crypto.createHash('sha256').update(String(valor)).digest('hex');
}

// Codigo de verificacion de 6 digitos
function generarCodigoVerificacion() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

// Token aleatorio url-safe (enlace de verificacion, state y codigo OAuth)
function generarTokenAleatorio(bytes = 32) {
  return crypto.randomBytes(bytes).toString('base64url');
}

module.exports = { hashearPassword, verificarPassword, hashSha256, generarCodigoVerificacion, generarTokenAleatorio };
