// Envio de correos con EmailJS desde el backend, usando el paquete de npm
// @emailjs/nodejs (numeral 4.1). La app NUNCA envia este correo: el codigo de
// verificacion quedaria expuesto.
// Si el envio falla, el servicio informa el error sin detenerse y la persona puede
// pedir el reenvio (numeral 4.1).
const emailjs = require('@emailjs/nodejs');
const environment = require('../config/environment');
const { registrarError, crearError } = require('../utils/helpers');

// Las plantillas de EmailJS no son uniformes: unas usan {{to_email}}, otras
// {{email}}, {{correo}} o {{destinatario}} para el campo *To Email*, y el cuerpo
// puede usar {{nombre}}/{{name}} y {{codigo}}/{{code}}/{{message}}. Enviamos
// todos los alias para que el correo llegue y muestre el codigo aunque la
// plantilla se haya creado con el formato generico de EmailJS.
function construirParametros(destinatario, nombre, codigo, enlace) {
  const asunto = 'Codigo de verificacion - Administracion de personas';
  const mensaje = [
    `Hola ${nombre},`,
    '',
    `Tu codigo de verificacion es: ${codigo}`,
    '',
    'Tambien puedes verificar tu cuenta con este enlace:',
    enlace,
    '',
    'El codigo vence en 15 minutos. Si no solicitaste este registro, ignora este mensaje.'
  ].join('\n');

  return {
    // Destinatario: segun el nombre que use el campo *To Email* de la plantilla
    to_email: destinatario,
    email: destinatario,
    correo: destinatario,
    destinatario: destinatario,
    to: destinatario,
    // Nombre
    nombre: nombre,
    name: nombre,
    user_name: nombre,
    to_name: nombre,
    // Codigo
    codigo: codigo,
    code: codigo,
    verification_code: codigo,
    otp: codigo,
    // Enlace de verificacion
    enlace: enlace,
    link: enlace,
    verification_link: enlace,
    // Cuerpo completo: las plantillas genericas muestran {{message}}
    mensaje: mensaje,
    message: mensaje,
    content: mensaje,
    body: mensaje,
    subject: asunto,
    asunto: asunto
  };
}

async function enviarCorreoVerificacion(destinatario, nombre, codigo, enlace = '') {
  if (!environment.emailjs.serviceId || !environment.emailjs.templateId || !environment.emailjs.publicKey) {
    // Credenciales no configuradas: error claro, sin detener el servicio
    throw crearError(
      'El envio de correos no esta configurado (variables EMAILJS_* ausentes); puede solicitar el reenvio mas tarde',
      503
    );
  }

  try {
    await emailjs.send(
      environment.emailjs.serviceId,
      environment.emailjs.templateId,
      construirParametros(destinatario, nombre, codigo, enlace),
      {
        publicKey: environment.emailjs.publicKey,
        privateKey: environment.emailjs.privateKey // clave privada: peticiones desde el servidor
      }
    );
    return true;
  } catch (error) {
    registrarError('emailService.enviarCorreoVerificacion', error);
    // Informa el error sin detener el servicio: la persona puede pedir reenvio.
    // Se conserva el detalle de EmailJS en los logs para diagnostico.
    const detalle = error?.text || error?.message || 'error desconocido';
    throw crearError(`No fue posible enviar el correo de verificacion (${detalle}). Puede solicitar el reenvio`, 503);
  }
}

module.exports = { enviarCorreoVerificacion };
