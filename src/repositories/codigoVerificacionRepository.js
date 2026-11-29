// PATRON REPOSITORY: codigos de verificacion de correo (codigo o enlace).
// Se guardan como hash SHA-256; el valor en texto plano solo viaja por correo.
// Estado en base de datos (no en memoria): soporta reinicios y varias instancias.
const { sql } = require('../config/database');

const CodigoVerificacionRepository = {
  async insertar(cuentaId, codigoHash, tipo, expiraEn) {
    const [fila] = await sql`
      INSERT INTO authentication.codigo_verificacion (cuenta_id, codigo_hash, tipo, expira_en)
      VALUES (${cuentaId}, ${codigoHash}, ${tipo}, ${expiraEn})
      RETURNING id`;
    return fila.id;
  },

  // El reenvio anula la verificacion anterior (numeral 4.1)
  async anularActivas(cuentaId) {
    await sql`
      UPDATE authentication.codigo_verificacion
      SET usado = TRUE
      WHERE cuenta_id = ${cuentaId} AND usado = FALSE`;
  },

  // Busca la verificacion vigente (no usada) mas reciente por hash
  async buscarVigente(cuentaId, codigoHash) {
    const filas = await sql`
      SELECT id, cuenta_id, codigo_hash, tipo, intentos, usado, expira_en
      FROM authentication.codigo_verificacion
      WHERE cuenta_id = ${cuentaId} AND codigo_hash = ${codigoHash} AND usado = FALSE
      ORDER BY creado_en DESC
      LIMIT 1`;
    return filas.length === 0 ? null : filas[0];
  },

  async incrementarIntentos(id, intentos) {
    await sql`
      UPDATE authentication.codigo_verificacion
      SET intentos = ${intentos}
      WHERE id = ${id}`;
  },

  async marcarUsado(id) {
    await sql`UPDATE authentication.codigo_verificacion SET usado = TRUE WHERE id = ${id}`;
  },

  async hayPendiente(cuentaId) {
    const filas = await sql`
      SELECT 1
      FROM authentication.codigo_verificacion
      WHERE cuenta_id = ${cuentaId} AND usado = FALSE AND expira_en > now()
      LIMIT 1`;
    return filas.length > 0;
  }
};

module.exports = CodigoVerificacionRepository;
