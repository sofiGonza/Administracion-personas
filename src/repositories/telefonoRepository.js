// ============================================================
// PATRON REPOSITORY: aisla el acceso a los datos (SQL) de Telefono.
// ============================================================
const { sql } = require('../config/database');
const Telefono = require('../models/Telefono');

const TelefonoRepository = {
  mapearFila(fila) {
    return new Telefono(fila.id, fila.numero_telefono, fila.tipo_telefono, fila.persona_id, fila.activo);
  },

  async listar() {
    const filas = await sql`
      SELECT id, numero_telefono, tipo_telefono, persona_id, activo
      FROM personal_management.telefono
      ORDER BY id DESC`;
    return filas.map(fila => this.mapearFila(fila));
  },

  async listarPorPersona(personaId) {
    const filas = await sql`
      SELECT id, numero_telefono, tipo_telefono, persona_id, activo
      FROM personal_management.telefono
      WHERE persona_id = ${personaId}
      ORDER BY id DESC`;
    return filas.map(fila => this.mapearFila(fila));
  },

  async buscarPorId(id) {
    const filas = await sql`
      SELECT id, numero_telefono, tipo_telefono, persona_id, activo
      FROM personal_management.telefono
      WHERE id = ${id}`;
    return filas.length === 0 ? null : this.mapearFila(filas[0]);
  },

  async insertar(telefono) {
    const [fila] = await sql`
      INSERT INTO personal_management.telefono (numero_telefono, tipo_telefono, persona_id, activo)
      VALUES (${telefono.numeroTelefono}, ${telefono.tipoTelefono}, ${telefono.personaId}, ${telefono.activo})
      RETURNING id`;
    return fila.id;
  },

  // La persona duena del telefono no se modifica
  async actualizar(telefono) {
    await sql`
      UPDATE personal_management.telefono
      SET numero_telefono = ${telefono.numeroTelefono},
          tipo_telefono = ${telefono.tipoTelefono},
          activo = ${telefono.activo}
      WHERE id = ${telefono.id}`;
  },

  // Borrado fisico: ninguna tabla referencia a telefono
  async eliminar(id) {
    await sql`DELETE FROM personal_management.telefono WHERE id = ${id}`;
  }
};

module.exports = TelefonoRepository;
