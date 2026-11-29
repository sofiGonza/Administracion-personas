// Constantes generales reutilizables en toda la aplicacion.
// Centralizar estos valores evita "numeros magicos" sueltos en el codigo.

// Tipos de telefono permitidos (regla de negocio)
const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otros'];

// Longitudes maximas (coinciden con las columnas del esquema personal_management)
const LIMITES = {
  TEXTO_CORTO: 45,   // nombres, apellidos, ciudad
  URL: 255,          // url de red social / perfil (se amplio desde VARCHAR(45))
  TELEFONO: 20,      // numero_telefono VARCHAR(20)
  CORREO: 120
};

// Regla de telefono: entre 7 y 15 digitos, admitiendo un + inicial
const PATRON_TELEFONO = /^\+?\d{7,15}$/;

module.exports = { TIPOS_TELEFONO, LIMITES, PATRON_TELEFONO };
