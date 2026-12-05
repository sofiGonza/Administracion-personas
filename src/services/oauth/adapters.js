// ============================================================
// PATRON ADAPTER: convierte el perfil de Google al formato interno,
// para que el resto del flujo OAuth no conozca los detalles del
// proveedor y se pueda agregar otro sin tocar la logica central.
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

module.exports = { adaptarPerfilGoogle };
