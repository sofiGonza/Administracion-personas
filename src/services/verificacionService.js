// Registro y gestion de la verificacion de correo (numeral 4.1).
//
// Reglas implementadas:
//  - codigo de 6 digitos: vence en 15 minutos, un solo uso, maximo 5 intentos,
//    guardado como hash SHA-256 (nunca en texto plano)
//  - reenvio: anula la verificacion anterior y genera una nueva
//  - solo una cuenta verificada puede iniciar sesion
//  - si falla el envio del correo, se informa el error sin detenerse
const CuentaRepository = require('../repositories/cuentaRepository');
const CodigoVerificacionRepository = require('../repositories/codigoVerificacionRepository');
const { enviarCorreoVerificacion } = require('./emailService');
const { publicar, suscribir } = require('./eventos');
const { hashearPassword, hashSha256, generarCodigoVerificacion, generarTokenAleatorio } = require('../utils/seguridad');
const { crearError, registrarError, normalizarCorreo } = require('../utils/helpers');
const { VENCIMIENTOS, MAX_INTENTOS_CODIGO } = require('../utils/constants');
const environment = require('../config/environment');
const Cuenta = require('../models/Cuenta');

// ---------------------------------------------------------------
// PATRON OBSERVER: el envio del correo se hace como OYENTE del evento
// "cuenta registrada". El flujo de registro solo publica el evento.
// ---------------------------------------------------------------
suscribir('cuentaRegistrada', async ({ cuenta }) => {
  await enviarVerificacion(cuenta);
});

// Crea (o reemplaza) una verificacion y envia el correo con el codigo.
async function enviarVerificacion(cuenta) {
  try {
    // Anula la verificacion anterior (el reenvio anula la anterior, numeral 4.1)
    await CodigoVerificacionRepository.anularActivas(cuenta.id);

    const codigo = generarCodigoVerificacion();
    const expiraCodigo = new Date(Date.now() + VENCIMIENTOS.CODIGO_MINUTOS * 60 * 1000);

    // El codigo y el enlace se guardan como HASH; el texto plano solo viaja por correo.
    // Se generan ambos para que la verificacion funcione con codigo o con enlace.
    await CodigoVerificacionRepository.insertar(cuenta.id, hashSha256(codigo), 'codigo', expiraCodigo);

    const tokenEnlace = `${cuenta.id}.${generarTokenAleatorio(24)}`;
    const expiraEnlace = new Date(Date.now() + VENCIMIENTOS.ENLACE_HORAS * 60 * 60 * 1000);
    await CodigoVerificacionRepository.insertar(cuenta.id, hashSha256(tokenEnlace), 'enlace', expiraEnlace);

    const enlace = `${environment.authPublicUrl}/api/auth/verificar?token=${encodeURIComponent(tokenEnlace)}`;

    await enviarCorreoVerificacion(cuenta.correo, cuenta.nombre, codigo, enlace);
    await publicar('verificacionEnviada', { correo: cuenta.correo });
    return true;
  } catch (error) {
    await publicar('verificacionFallida', { correo: cuenta.correo, motivo: error.message });
    registrarError('verificacionService.enviarVerificacion', error);
    // Informa el error sin detenerse: la persona puede pedir el reenvio
    throw error;
  }
}

class VerificacionService {
  // POST /api/auth/registro: crea la cuenta pendiente de verificacion y publica el
  // evento que dispara el correo (Observer).
  async registrar(datos) {
    try {
      const correo = normalizarCorreo(datos.correo);
      const existente = await CuentaRepository.buscarPorCorreo(correo);
      if (existente) {
        throw crearError('El correo ya esta registrado', 409);
      }

      // La contraseña se hashea con scrypt + sal antes de tocar el modelo
      const cuenta = new Cuenta(null, correo, datos.nombre, hashearPassword(datos.password), false);
      cuenta.validarRegistro();

      cuenta.id = await CuentaRepository.insertar(cuenta);

      // PATRON OBSERVER: publicar el evento dispara el envio del correo.
      // publicar devuelve los errores de los oyentes para no ocultar un fallo.
      const erroresEnvio = await publicar('cuentaRegistrada', { cuenta });
      if (erroresEnvio.length > 0) {
        // El registro quedo creado; el error de correo se informa sin detenerse
        return {
          cuenta,
          aviso: 'Cuenta creada, pero no fue posible enviar el correo de verificacion. Puede solicitar el reenvio.'
        };
      }

      return { cuenta, aviso: 'Cuenta creada. Revise su correo para el codigo de verificacion.' };
    } catch (error) {
      registrarError('VerificacionService.registrar', error);
      throw error;
    }
  }

  // POST /api/auth/reenviar-verificacion: nueva verificacion (anula la anterior).
  // Responde 200 aunque el correo no exista, para no revelar cuentas registradas.
  async reenviar(correoRecibido) {
    try {
      const correo = normalizarCorreo(correoRecibido);
      const cuenta = await CuentaRepository.buscarPorCorreo(correo);

      if (cuenta && !cuenta.verificado) {
        await enviarVerificacion(cuenta);
      }

      return { mensaje: 'Si el correo corresponde a una cuenta sin verificar, se envio un nuevo codigo.' };
    } catch (error) {
      registrarError('VerificacionService.reenviar', error);
      throw error;
    }
  }

  // POST /api/auth/verificar: comprueba el codigo de 6 digitos
  async verificarConCodigo(correoRecibido, codigo) {
    try {
      const correo = normalizarCorreo(correoRecibido);
      const cuenta = await CuentaRepository.buscarPorCorreo(correo);
      if (!cuenta) {
        throw crearError('Codigo de verificacion invalido', 400);
      }
      if (cuenta.verificado) {
        return { mensaje: 'La cuenta ya estaba verificada.' };
      }

      return await this.#consumirVerificacion(cuenta, hashSha256(codigo), 'codigo');
    } catch (error) {
      registrarError('VerificacionService.verificarConCodigo', error);
      throw error;
    }
  }

  // GET /api/auth/verificar?token=...: comprueba el enlace de 24 horas
  async verificarConEnlace(token) {
    try {
      if (!token || typeof token !== 'string') {
        throw crearError('Token de verificacion invalido', 400);
      }
      // El enlace apunta a la cuenta por su id en la primera parte del token
      const [idTexto, secreto] = String(token).split('.');
      if (!/^\d+$/.test(idTexto || '') || !secreto) {
        throw crearError('Token de verificacion invalido', 400);
      }

      const cuenta = await CuentaRepository.buscarPorId(Number(idTexto));
      if (!cuenta) {
        throw crearError('Token de verificacion invalido', 400);
      }
      if (cuenta.verificado) {
        return { cuenta, mensaje: 'La cuenta ya estaba verificada.' };
      }

      return await this.#consumirVerificacion(cuenta, hashSha256(token), 'enlace');
    } catch (error) {
      registrarError('VerificacionService.verificarConEnlace', error);
      throw error;
    }
  }

  // Reglas comunes de consumo: vigencia, un solo uso y maximo de intentos
  async #consumirVerificacion(cuenta, hashBuscado, tipo) {
    const verificacion = await CodigoVerificacionRepository.buscarVigente(cuenta.id, hashBuscado);

    if (!verificacion) {
      // El codigo no coincide: si hay un codigo activo, cuenta el intento fallido.
      if (tipo === 'codigo') {
        const intentos = await this.registrarIntentoFallido(cuenta);
        if (intentos !== null && intentos >= MAX_INTENTOS_CODIGO) {
          throw crearError('Se supero el numero maximo de intentos. Solicite un reenvio', 400);
        }
      }
      throw crearError('Codigo de verificacion invalido, ya se uso o vencio', 400);
    }

    if (verificacion.tipo !== tipo) {
      throw crearError('Codigo de verificacion invalido, ya se uso o vencio', 400);
    }

    if (verificacion.expirado) {
      throw crearError('El codigo de verificacion vencio. Solicite un reenvio', 400);
    }

    // Maximo 5 intentos para un codigo (numeral 4.1)
    if (verificacion.tipo === 'codigo' && verificacion.intentos >= MAX_INTENTOS_CODIGO) {
      throw crearError('Se supero el numero maximo de intentos. Solicite un reenvio', 400);
    }

    // Un solo uso: se anulan TODAS las verificaciones activas de la cuenta
    // (el codigo y el enlace dejan de servir) y se marca la cuenta como verificada.
    await CodigoVerificacionRepository.anularActivas(cuenta.id);
    await CuentaRepository.marcarVerificado(cuenta.id);

    return { cuenta: { id: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre }, mensaje: 'Cuenta verificada correctamente. Ya puede iniciar sesion.' };
  }

  // Registra el intento fallido de un codigo (cuenta los 5 intentos).
  // Devuelve el total de intentos o null si no hay un codigo activo.
  async registrarIntentoFallido(cuenta) {
    try {
      const verificacion = await CodigoVerificacionRepository.buscarActivaPorTipo(cuenta.id, 'codigo');
      if (!verificacion || verificacion.expirado || verificacion.intentos >= MAX_INTENTOS_CODIGO) {
        return verificacion ? verificacion.intentos : null;
      }
      return await CodigoVerificacionRepository.incrementarIntentos(verificacion.id);
    } catch (error) {
      registrarError('VerificacionService.registrarIntentoFallido', error);
      return null;
    }
  }
}

module.exports = new VerificacionService();
