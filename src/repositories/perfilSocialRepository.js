// ============================================================
// PATRON REPOSITORY: aisla el acceso a los datos (SQL) de PerfilSocial.
// ============================================================
const { sql } = require('../config/database');
const PerfilSocial = require('../models/PerfilSocial');

const PerfilSocialRepository = {
  mapearFila(fila) {
    return new PerfilSocial(fila.red_social_id, fila.persona_id, fila.url_perfil, fila.nombre_red ?? null);
  },

  async listar() {
    const filas = await sql`
      SELECT ps.red_social_id, ps.persona_id, ps.url_perfil, rs.nombre AS nombre_red
      FROM personal_management.perfil_social ps
      JOIN personal_management.red_social rs ON rs.id = ps.red_social_id
      ORDER BY ps.red_social_id DESC, ps.persona_id DESC`;
    return filas.map(fila => this.mapearFila(fila));
  },

  async listarPorPersona(personaId) {
    const filas = await sql`
      SELECT ps.red_social_id, ps.persona_id, ps.url_perfil, rs.nombre AS nombre_red
      FROM personal_management.perfil_social ps
      JOIN personal_management.red_social rs ON rs.id = ps.red_social_id
      WHERE ps.persona_id = ${personaId}
      ORDER BY ps.red_social_id DESC`;
    return filas.map(fila => this.mapearFila(fila));
  },

  async insertar(perfil) {
    await sql`
      INSERT INTO personal_management.perfil_social (red_social_id, persona_id, url_perfil)
      VALUES (${perfil.redSocialId}, ${perfil.personaId}, ${perfil.urlPerfil})`;
  },

  // La llave de la relacion no cambia: solo se actualiza la url del perfil
  async actualizar(perfil) {
    await sql`
      UPDATE personal_management.perfil_social
      SET url_perfil = ${perfil.urlPerfil}
      WHERE red_social_id = ${perfil.redSocialId} AND persona_id = ${perfil.personaId}`;
  },

  // Borrado fisico por la llave compuesta
  async eliminar(redSocialId, personaId) {
    await sql`
      DELETE FROM personal_management.perfil_social
      WHERE red_social_id = ${redSocialId} AND persona_id = ${personaId}`;
  }
};

module.exports = PerfilSocialRepository;
