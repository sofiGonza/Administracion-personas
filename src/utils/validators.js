// Reglas de validacion de los datos recibidos en el body de cada peticion.
// Cada funcion recibe el objeto "datos" (req.body) y devuelve un arreglo de
// mensajes de error. Si el arreglo esta vacio, los datos son validos.
// Ante errores el middleware validarCon responde 400 indicando que campo fallo.
const { TIPOS_TELEFONO, PATRON_TELEFONO, LIMITES } = require('./constants');

function esTextoNoVacio(valor) {
  return typeof valor === 'string' && valor.trim().length > 0;
}

function esEnteroPositivo(valor) {
  return typeof valor === 'number' ? Number.isSafeInteger(valor) && valor > 0 : typeof valor === 'string' && /^\d+$/.test(valor.trim());
}

function esUrlValida(valor) {
  return typeof valor === 'string' && /^https?:\/\/.+/i.test(valor.trim());
}

// Valida los datos para crear/actualizar una Persona
function validarPersona(datos) {
  const errores = [];

  if (!esTextoNoVacio(datos.primerNombre)) {
    errores.push('El campo primerNombre es obligatorio');
  } else if (datos.primerNombre.trim().length > LIMITES.TEXTO_CORTO) {
    errores.push(`El campo primerNombre no puede superar ${LIMITES.TEXTO_CORTO} caracteres`);
  }
  if (!esTextoNoVacio(datos.primerApellido)) {
    errores.push('El campo primerApellido es obligatorio');
  } else if (datos.primerApellido.trim().length > LIMITES.TEXTO_CORTO) {
    errores.push(`El campo primerApellido no puede superar ${LIMITES.TEXTO_CORTO} caracteres`);
  }
  if (!datos.fechaNacimiento || isNaN(Date.parse(datos.fechaNacimiento))) {
    errores.push('El campo fechaNacimiento es obligatorio y debe ser una fecha valida');
  } else if (new Date(datos.fechaNacimiento) > new Date()) {
    errores.push('El campo fechaNacimiento no puede ser una fecha futura');
  }
  if (!esTextoNoVacio(datos.ciudadDomicilio)) {
    errores.push('El campo ciudadDomicilio es obligatorio');
  }
  // La edad y el estado NO se toman del cliente: los calcula/asigna el servidor

  return errores;
}

// Valida los datos para crear/actualizar un Telefono
function validarTelefono(datos) {
  const errores = [];

  if (!esTextoNoVacio(datos.numeroTelefono) || !PATRON_TELEFONO.test(datos.numeroTelefono.trim())) {
    errores.push('El campo numeroTelefono debe tener entre 7 y 15 digitos (admite un + inicial)');
  }
  if (!TIPOS_TELEFONO.includes(datos.tipoTelefono)) {
    errores.push(`El campo tipoTelefono debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`);
  }
  if (!esEnteroPositivo(datos.personaId)) {
    errores.push('El campo personaId es obligatorio y debe ser un entero positivo');
  }
  if (datos.activo !== undefined && ![0, 1, true, false].includes(datos.activo)) {
    errores.push('El campo activo debe ser 0 o 1');
  }

  return errores;
}

// Valida los datos para crear/actualizar una Red Social
function validarRedSocial(datos) {
  const errores = [];

  if (!esTextoNoVacio(datos.nombre)) {
    errores.push('El campo nombre es obligatorio');
  } else if (datos.nombre.trim().length > LIMITES.TEXTO_CORTO) {
    errores.push(`El campo nombre no puede superar ${LIMITES.TEXTO_CORTO} caracteres`);
  }
  if (!esUrlValida(datos.url)) {
    errores.push('El campo url debe empezar por http:// o https://');
  }

  return errores;
}

// Valida los datos para crear un Perfil Social
function validarPerfilSocial(datos) {
  const errores = [];

  if (!esEnteroPositivo(datos.redSocialId)) {
    errores.push('El campo redSocialId es obligatorio y debe ser un entero positivo');
  }
  if (!esEnteroPositivo(datos.personaId)) {
    errores.push('El campo personaId es obligatorio y debe ser un entero positivo');
  }
  if (!esUrlValida(datos.urlPerfil)) {
    errores.push('El campo urlPerfil debe empezar por http:// o https://');
  }

  return errores;
}

module.exports = { validarPersona, validarTelefono, validarRedSocial, validarPerfilSocial };
