// Cliente HTTPS hacia el microservicio de gestion de personal.
// Reenvia el token del usuario (el mismo JWT que llego a srv-reportes) y controla
// la demora o caida del servicio del que depende (502/503, numeral 6.3).
// PATRON DECORATOR: la funcion conReintentos envuelve una llamada y agrega
// reintentos con espera sin cambiar su codigo (numeral 8.2).
const environment = require('../config/environment');
const { crearError, registrarError } = require('../utils/helpers');

// Una llamada HTTPS con fetch, token reenviado y tiempo maximo de espera
async function llamarGestion(ruta, token) {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), environment.gestion.timeoutMs);

  try {
    const respuesta = await fetch(`${environment.gestion.url}${ruta}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controlador.signal
    });

    if (respuesta.status === 401) {
      throw crearError('Token invalido o expirado', 401);
    }
    if (!respuesta.ok) {
      let mensaje = 'El servicio de gestion de personal respondio con un error';
      try {
        const cuerpo = await respuesta.json();
        if (cuerpo && cuerpo.error) mensaje = cuerpo.error;
      } catch {
        // cuerpo no JSON: se conserva el mensaje generico
      }
      throw crearError(mensaje, 502);
    }

    return await respuesta.json();
  } catch (error) {
    if (error.statusCode) {
      throw error; // error de negocio ya clasificado
    }
    registrarError('gestionClient', error);
    // Red fuera de servicio, timeout o direccion equivocada: dependencia no responde
    throw crearError('El servicio de gestion de personal no responde', 503);
  } finally {
    clearTimeout(temporizador);
  }
}

// Agrega reintentos a una operacion sin modificarla (patron Decorator)
async function conReintentos(operacion, intentosMaximos = 2, esperaMs = 1500) {
  let ultimoError;
  for (let intento = 1; intento <= intentosMaximos; intento++) {
    try {
      return await operacion();
    } catch (error) {
      ultimoError = error;
      // Los errores de negocio (401, 502) no se reintentan: solo caidas/timeout (503)
      if (error.statusCode !== 503 || intento === intentosMaximos) {
        throw error;
      }
      await new Promise(resolver => setTimeout(resolver, esperaMs));
    }
  }
  throw ultimoError;
}

// Obtiene los datos consolidados del personal desde srv-gestion.
// Ruta compuesta: GET /api/usuarios/reporte-datos entrega personas con telefonos
// y perfiles en una sola respuesta (numeral 6.1).
async function obtenerDatosPersonas(token) {
  return conReintentos(() => llamarGestion('/api/usuarios/reporte-datos', token));
}

module.exports = { obtenerDatosPersonas };
