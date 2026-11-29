// ============================================================
// PATRON REPOSITORY: aísla el SQL del esquema authentication.
// Los services no conocen SQL. Todas las consultas usan plantillas
// sql`...${valor}` (parametros, nunca concatenacion).
// ============================================================
const { sql } = require('../config/database');
const Cuenta = require('../models/Cuenta');

const CuentaRepository = {
  mapearFila(fila) {
    return new Cuenta(fila.id, fila.correo, fila.nombre, fila.password_hash, fila.verificado);
  },

  async buscarPorCorreo(correo) {
    const filas = await sql`
      SELECT id, correo, nombre, password_hash, verificado
      FROM authentication.cuenta
      WHERE correo = ${correo}`;
    return filas.length === 0 ? null : this.mapearFila(filas[0]);
  },

  async buscarPorId(id) {
    const filas = await sql`
      SELECT id, correo, nombre, password_hash, verificado
      FROM authentication.cuenta
      WHERE id = ${id}`;
    return filas.length === 0 ? null : this.mapearFila(filas[0]);
  },

  async insertar(cuenta) {
    const [fila] = await sql`
      INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificado)
      VALUES (${cuenta.correo}, ${cuenta.nombre}, ${cuenta.passwordHash}, ${cuenta.verificado})
      RETURNING id`;
    return fila.id;
  },

  async marcarVerificado(id) {
    await sql`UPDATE authentication.cuenta SET verificado = TRUE WHERE id = ${id}`;
  },

  // Anula la contraseña de una cuenta (al asumir un correo via OAuth sin verificar)
  async anularPassword(id) {
    await sql`UPDATE authentication.cuenta SET password_hash = NULL WHERE id = ${id}`;
  },

  async actualizarPasswordHash(id, passwordHash) {
    await sql`UPDATE authentication.cuenta SET password_hash = ${passwordHash} WHERE id = ${id}`;
  }
};

module.exports = CuentaRepository;
