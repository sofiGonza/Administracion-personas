// Constantes generales del servicio de autenticacion.

const LIMITES = {
  CORREO: 120,
  NOMBRE: 100
};

// Vencimientos (numeral 4.1 y 4.2)
const VENCIMIENTOS = {
  CODIGO_MINUTOS: 15,        // codigo de verificacion: maximo 15 minutos
  ENLACE_HORAS: 24,          // enlace de verificacion: maximo 24 horas
  CODIGO_OAUTH_MINUTOS: 5,   // codigo de un solo uso del callback: maximo 5 minutos
  STATE_MINUTOS: 10          // state de OAuth
};

// Maximo de intentos para digitar un codigo de verificacion
const MAX_INTENTOS_CODIGO = 5;

module.exports = { LIMITES, VENCIMIENTOS, MAX_INTENTOS_CODIGO };
