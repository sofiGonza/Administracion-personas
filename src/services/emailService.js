// Envio de correos con EmailJS desde el backend, usando el paquete de npm
// @emailjs/nodejs (numeral 4.1). La app NUNCA envia este correo: el codigo de
// verificacion quedaria expuesto.
// Si el envio falla, el servicio informa el error sin detenerse y la persona puede
// pedir el reenvio (numeral 4.1).
const emailjs = require('@emailjs/nodejs');
const environment = require('../config/environment');
const { registrarError, crearError } = require('../utils/helpers');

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
      {
        to_email: destinatario,
        nombre: nombre,
        codigo: codigo,
        // Variable opcional: si la plantilla la usa, muestra el enlace de 24 h.
        enlace: enlace
      },
      {
        publicKey: environment.emailjs.publicKey,
        privateKey: environment.emailjs.privateKey // clave privada: peticiones desde el servidor
      }
    );
    return true;
  } catch (error) {
    registrarError('emailService.enviarCorreoVerificacion', error);
    // Informa el error sin detener el servicio: la persona puede pedir reenvio
    throw crearError('No fue posible enviar el correo de verificacion. Puede solicitar el reenvio', 503);
  }
}

module.exports = { enviarCorreoVerificacion };
