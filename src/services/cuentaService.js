// CuentaService: inicio de sesion con correo, emision del JWT (HS256 con vencimiento
// configurable) y perfil de la cuenta (numerales 4.1 y 4.3).
//  - 401 con el MISMO mensaje para correo inexistente o clave errada
//  - 403 si la clave es correcta pero la cuenta no esta verificada
const CuentaRepository = require('../repositories/cuentaRepository');
const { verificarPassword } = require('../utils/seguridad');
const { crearError, registrarError, normalizarCorreo } = require('../utils/helpers');
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');
const Cuenta = require('../models/Cuenta');

class CuentaService {
  // POST /api/auth/login
  async iniciarSesion(correoRecibido, password) {
    try {
      const correo = normalizarCorreo(correoRecibido);
      const cuenta = await CuentaRepository.buscarPorCorreo(correo);

      // Mismo mensaje en ambos casos para no revelar si el correo existe (401)
      if (!cuenta || !cuenta.passwordHash || !verificarPassword(password, cuenta.passwordHash)) {
        throw crearError('Correo o contraseña incorrectos', 401);
      }

      // Clave correcta pero cuenta sin verificar: 403 (numeral 4.4)
      if (!cuenta.verificado) {
        throw crearError('La cuenta no esta verificada. Revise su correo o solicite el reenvio', 403);
      }

      return { token: this.emitirToken(cuenta), cuenta: cuenta.toJSON() };
    } catch (error) {
      registrarError('CuentaService.iniciarSesion', error);
      throw error;
    }
  }

  // Los tres metodos de ingreso (correo, Google, Facebook) entregan el mismo tipo de
  // JWT: identificador de la cuenta (sub), correo y vencimiento, HS256 (numeral 4.3).
  emitirToken(cuenta) {
    return jwt.sign({ correo: cuenta.correo }, environment.jwt.secret, {
      algorithm: 'HS256',
      subject: String(cuenta.id),
      expiresIn: environment.jwt.expiraSegundos
    });
  }

  // GET /api/auth/perfil: datos de la cuenta sin informacion sensible
  async perfil(id) {
    try {
      const cuenta = await CuentaRepository.buscarPorId(id);
      if (!cuenta) {
        throw crearError('Cuenta no encontrada', 404);
      }
      return cuenta.toJSON();
    } catch (error) {
      registrarError('CuentaService.perfil', error);
      throw error;
    }
  }

  // Usado por OAuth: crea la cuenta si el correo es nuevo, o la devuelve si existe.
  // Una sola cuenta por correo: si ya existe, la identidad del proveedor se vincula.
  // Si esa cuenta no estaba verificada, se anula su contraseña para que nadie se
  // apropie de un correo ajeno (numeral 4.2).
  async crearOVincularPorOAuth(correo, nombre) {
    const existente = await CuentaRepository.buscarPorCorreo(normalizarCorreo(correo));

    if (existente) {
      if (!existente.verificado) {
        await CuentaRepository.anularPassword(existente.id);
      }
      return { cuenta: existente, creada: false };
    }

    // Cuenta nueva via OAuth: sin contraseña, ya verificada (el correo lo valido el proveedor)
    const cuenta = new Cuenta(null, correo, nombre || correo.split('@')[0], null, true);
    cuenta.id = await CuentaRepository.insertar(cuenta);
    return { cuenta, creada: true };
  }
}

module.exports = new CuentaService();
