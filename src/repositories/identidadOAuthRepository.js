// PATRON REPOSITORY: identidades OAuth (Google / Facebook) vinculadas a cuentas.
const { sql } = require('../config/database');

const IdentidadOAuthRepository = {
  // Devuelve la identidad si el proveedor ya vinculo este usuario
  async buscar(proveedor, proveedorUsuarioId) {
    const filas = await sql`
      SELECT id, cuenta_id, proveedor, proveedor_usuario_id
      FROM authentication.identidad_oauth
      WHERE proveedor = ${proveedor} AND proveedor_usuario_id = ${String(proveedorUsuarioId)}`;
    return filas.length === 0 ? null : filas[0];
  },

  async vincular(cuentaId, proveedor, proveedorUsuarioId) {
    await sql`
      INSERT INTO authentication.identidad_oauth (cuenta_id, proveedor, proveedor_usuario_id)
      VALUES (${cuentaId}, ${proveedor}, ${String(proveedorUsuarioId)})`;
  }
};

module.exports = IdentidadOAuthRepository;
