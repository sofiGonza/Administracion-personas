// ============================================================
// PATRON REPOSITORY: aisla el acceso a los datos (SQL) de RedSocial.
// ============================================================
const { sql } = require('../config/database');
const RedSocial = require('../models/RedSocial');

const RedSocialRepository = {
  mapearFila(fila) {
    return new RedSocial(fila.id, fila.nombre, fila.url);
  },

  async listar() {
    const filas = await sql`
      SELECT id, nombre, url
      FROM personal_management.red_social
      ORDER BY id DESC`;
    return filas.map(fila => this.mapearFila(fila));
  },

  async buscarPorId(id) {
    const filas = await sql`
      SELECT id, nombre, url
      FROM personal_management.red_social
      WHERE id = ${id}`;
    return filas.length === 0 ? null : this.mapearFila(filas[0]);
  },

  // Cuenta cuantos perfiles usan esta red: se usa para impedir el borrado (409)
  async contarPerfiles(id) {
    const [fila] = await sql`
      SELECT COUNT(*) AS total
      FROM personal_management.perfil_social
      WHERE red_social_id = ${id}`;
    return Number(fila.total);
  },

  async insertar(redSocial) {
    const [fila] = await sql`
      INSERT INTO personal_management.red_social (nombre, url)
      VALUES (${redSocial.nombre}, ${redSocial.url})
      RETURNING id`;
    return fila.id;
  },

  async actualizar(redSocial) {
    await sql`
      UPDATE personal_management.red_social
      SET nombre = ${redSocial.nombre}, url = ${redSocial.url}
      WHERE id = ${redSocial.id}`;
  },

  // Borrado fisico: el service verifica antes que no haya perfiles asociados
  async eliminar(id) {
    await sql`DELETE FROM personal_management.red_social WHERE id = ${id}`;
  }
};

module.exports = RedSocialRepository;
