// PATRON REPOSITORY: state de OAuth y codigos de un solo uso del callback.
// Ambos viven en la base de datos (no en memoria) para sobrevivir reinicios y
// varias instancias en la nube (numeral 9.3). Se guardan como hash.
const { sql } = require('../config/database');
const { crearError } = require('../utils/helpers');

const OAuthRepository = {
  // --- state del flujo Authorization Code ---
  async guardarState(state, proveedor, expiraEn) {
    await sql`
      INSERT INTO authentication.oauth_state (state, proveedor, expira_en)
      VALUES (${state}, ${proveedor}, ${expiraEn})`;
  },

  async consumirState(state) {
    const filas = await sql`
      DELETE FROM authentication.oauth_state
      WHERE state = ${state}
      RETURNING proveedor, expira_en`;
    if (filas.length === 0) {
      return null;
    }
    return filas[0];
  },

  // --- codigo de un solo uso que el callback entrega a la app ---
  async guardarCodigoOAuth(codigoHash, cuentaId, expiraEn) {
    await sql`
      INSERT INTO authentication.codigo_oauth (codigo_hash, cuenta_id, expira_en)
      VALUES (${codigoHash}, ${cuentaId}, ${expiraEn})`;
  },

  // Intercambia el codigo por la cuenta: un solo uso (se elimina al leerlo)
  async consumirCodigoOAuth(codigoHash) {
    let filas;
    try {
      filas = await sql`
        DELETE FROM authentication.codigo_oauth
        WHERE codigo_hash = ${codigoHash}
        RETURNING cuenta_id, expira_en`;
    } catch (error) {
      // Error de conexion a la base de datos: 503, no 500 (dependencia no responde)
      if (['ECONNREFUSED', 'ETIMEDOUT', 'ECONNRESET', 'EAI_AGAIN'].includes(error.code) || error.code === '28P01') {
        throw crearError('La base de datos no esta disponible en este momento', 503);
      }
      throw error;
    }
    if (filas.length === 0) {
      return null;
    }
    return filas[0];
  }
};

module.exports = OAuthRepository;
