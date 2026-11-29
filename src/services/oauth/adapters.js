// ============================================================
// PATRON ADAPTER: convierte los perfiles de Google y Facebook a un
// mismo formato interno, para que el resto del flujo OAuth no conozca
// las diferencias entre proveedores.
// ============================================================

// Perfil normalizado interno
// { proveedor, proveedorUsuarioId, correo, nombre }

function adaptarPerfilGoogle(perfilGoogle) {
  return {
    proveedor: 'google',
    proveedorUsuarioId: String(perfilGoogle.sub || perfilGoogle.id || ''),
    correo: (perfilGoogle.email || '').toLowerCase(),
    nombre: perfilGoogle.name || perfilGoogle.email || '',
    correoVerificado: perfilGoogle.email_verified !== false
  };
}

function adaptarPerfilFacebook(perfilFacebook) {
  return {
    proveedor: 'facebook',
    proveedorUsuarioId: String(perfilFacebook.id || ''),
    correo: (perfilFacebook.email || '').toLowerCase(),
    nombre: perfilFacebook.name || perfilFacebook.email || '',
    correoVerificado: Boolean(perfilFacebook.email)
  };
}

module.exports = { adaptarPerfilGoogle, adaptarPerfilFacebook };
