// Reglas de validacion de los datos recibidos. Cada funcion devuelve un arreglo de
// mensajes; si esta vacio, los datos son validos. El middleware validarCon responde
// 400 con el detalle de cada campo (numeral 8.3).
const { LIMITES } = require('./constants');

// Formato de correo simple y suficiente para la evaluacion
const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Contraseña: minimo 8 caracteres, con mayuscula, minuscula y numero (regla 8.3)
function validarFortalezaPassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'El campo password debe tener al menos 8 caracteres';
  }
  if (!/[A-Z]/.test(password)) {
    return 'El campo password debe incluir al menos una mayuscula';
  }
  if (!/[a-z]/.test(password)) {
    return 'El campo password debe incluir al menos una minuscula';
  }
  if (!/\d/.test(password)) {
    return 'El campo password debe incluir al menos un numero';
  }
  return null;
}

function esEnteroPositivo(valor) {
  return typeof valor === 'number' ? Number.isSafeInteger(valor) && valor > 0 : typeof valor === 'string' && /^\d+$/.test(valor.trim());
}

function validarRegistro(datos) {
  const errores = [];

  if (typeof datos.correo !== 'string' || !PATRON_CORREO.test(datos.correo.trim()) || datos.correo.trim().length > LIMITES.CORREO) {
    errores.push('El campo correo debe ser un correo valido (maximo 120 caracteres)');
  }
  const errorPassword = validarFortalezaPassword(datos.password);
  if (errorPassword) {
    errores.push(errorPassword);
  }
  if (typeof datos.nombre !== 'string' || !datos.nombre.trim() || datos.nombre.trim().length > LIMITES.NOMBRE) {
    errores.push(`El campo nombre es obligatorio y no puede superar ${LIMITES.NOMBRE} caracteres`);
  }

  return errores;
}

function validarLogin(datos) {
  const errores = [];

  if (typeof datos.correo !== 'string' || !datos.correo.trim()) {
    errores.push('El campo correo es obligatorio');
  }
  if (typeof datos.password !== 'string' || !datos.password) {
    errores.push('El campo password es obligatorio');
  }

  return errores;
}

function validarVerificacionCodigo(datos) {
  const errores = [];

  if (typeof datos.correo !== 'string' || !datos.correo.trim()) {
    errores.push('El campo correo es obligatorio');
  }
  if (typeof datos.codigo !== 'string' || !/^\d{6}$/.test(datos.codigo.trim())) {
    errores.push('El campo codigo debe ser el codigo de 6 digitos recibido');
  }

  return errores;
}

function validarReenvio(datos) {
  const errores = [];

  if (typeof datos.correo !== 'string' || !PATRON_CORREO.test(datos.correo.trim())) {
    errores.push('El campo correo debe ser un correo valido');
  }

  return errores;
}

function validarIntercambioCodigo(datos) {
  const errores = [];

  if (typeof datos.codigo !== 'string' || !/^[A-Za-z0-9_-]{20,}$/.test(datos.codigo.trim())) {
    errores.push('El campo codigo es obligatorio (codigo de un solo uso entregado por el callback de OAuth)');
  }

  return errores;
}

module.exports = {
  validarRegistro,
  validarLogin,
  validarVerificacionCodigo,
  validarReenvio,
  validarIntercambioCodigo,
  PATRON_CORREO,
  validarFortalezaPassword
};
