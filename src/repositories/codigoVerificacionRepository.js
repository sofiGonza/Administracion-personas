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

  // Busca la verificacion mas reciente por hash (no usada). Devuelve tambien si
  // ya vencio, para informar el motivo sin depender de la zona horaria del servidor.
  async buscarVigente(cuentaId, codigoHash) {
    const filas = await sql`
      SELECT id, cuenta_id, codigo_hash, tipo, intentos, usado, expira_en,
             (expira_en <= now()) AS expirado
      FROM authentication.codigo_verificacion
      WHERE cuenta_id = ${cuentaId} AND codigo_hash = ${codigoHash} AND usado = FALSE
      ORDER BY creado_en DESC
      LIMIT 1`;
    return filas.length === 0 ? null : filas[0];
  },

  // Busca la verificacion activa mas reciente de un tipo (codigo o enlace).
  // Se usa para contar los intentos fallidos del codigo.
  async buscarActivaPorTipo(cuentaId, tipo) {
    const filas = await sql`
      SELECT id, cuenta_id, codigo_hash, tipo, intentos, usado, expira_en,
             (expira_en <= now()) AS expirado
      FROM authentication.codigo_verificacion
      WHERE cuenta_id = ${cuentaId} AND tipo = ${tipo} AND usado = FALSE
      ORDER BY creado_en DESC
      LIMIT 1`;
    return filas.length === 0 ? null : filas[0];
  },

  // Incremento atomico: evita perder intentos con peticiones concurrentes.
  async incrementarIntentos(id) {
    const [fila] = await sql`
      UPDATE authentication.codigo_verificacion
      SET intentos = intentos + 1
      WHERE id = ${id}
      RETURNING intentos`;
    return fila ? fila.intentos : 0;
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
