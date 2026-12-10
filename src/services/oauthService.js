// Flujo OAuth 2.0 Authorization Code manejado por el backend (numeral 4.2):
//  1. GET /api/auth/google -> redirige al proveedor con state aleatorio
//     (guardado en la base de datos, numeral 9.3)
//  2. El proveedor regresa a /callback con code y state; se comprueba el state
//  3. Se intercambia el code por el perfil (Strategy + Adapter)
//  4. Se crea o vincula la cuenta (una sola cuenta por correo)
//  5. Se redirige al frontend web (APP_REDIRECT_URL) o al enlace profundo de la
//     app (APP_REDIRECT_URL_NATIVE) con un codigo de un solo uso que vence en 5
//     minutos y se guarda como hash. El JWT NUNCA viaja en la URL.
//  6. POST /api/auth/oauth/token intercambia ese codigo por el JWT.
const OAuthRepository = require('../repositories/oauthRepository');
const IdentidadOAuthRepository = require('../repositories/identidadOAuthRepository');
const cuentaService = require('./cuentaService');
const { crearEstrategia } = require('./oauth/estrategias');
const { hashSha256, generarTokenAleatorio } = require('../utils/seguridad');
const { crearError, registrarError } = require('../utils/helpers');
const { VENCIMIENTOS } = require('../utils/constants');
const environment = require('../config/environment');

// El destino (web o app movil) viaja dentro del state, que ya se guarda en la
// base de datos. Como el callback exige que el state coincida exactamente con
// la fila guardada, nadie puede alterar el destino sin invalidar el flujo.
const SUFIJO_DESTINO_NATIVO = '.n';

class OAuthService {
  // Paso 1: URL de autorizacion del proveedor (con state aleatorio persistido)
  async iniciar(proveedor, destino = 'web') {
    try {
      const estrategia = crearEstrategia(proveedor);

      const state = generarTokenAleatorio(24);
      const stateConDestino = destino === 'nativo' ? `${state}${SUFIJO_DESTINO_NATIVO}` : state;
      const expiraEn = new Date(Date.now() + VENCIMIENTOS.STATE_MINUTOS * 60 * 1000);
      await OAuthRepository.guardarState(stateConDestino, estrategia.proveedor, expiraEn);

      return estrategia.construirUrlAutorizacion(stateConDestino);
    } catch (error) {
      registrarError('OAuthService.iniciar', error);
      throw error;
    }
  }

  // Paso 2-5: callback del proveedor -> codigo de un solo uso hacia la app
  async completar(proveedor, code, state) {
    try {
      if (!code) {
        // La persona cancelo el ingreso en el proveedor (numeral 4.2)
        throw crearError('El ingreso fue cancelado o el proveedor no devolvio el codigo de autorizacion', 400);
      }
      if (!state) {
        throw crearError('Respuesta del proveedor invalida (falta state)', 400);
      }

      // El state es de un solo uso: consumirlo lo elimina
      const stateGuardado = await OAuthRepository.consumirState(state);
      if (!stateGuardado || stateGuardado.proveedor !== proveedor) {
        throw crearError('El state recibido es invalido o ya se uso', 400);
      }
      if (new Date(stateGuardado.expira_en) < new Date()) {
        throw crearError('El state recibido vencio. Vuelva a iniciar el ingreso', 400);
      }

      // El destino se recupera del state ya validado contra la base de datos.
      const esNativo = String(state).endsWith(SUFIJO_DESTINO_NATIVO);

      const estrategia = crearEstrategia(proveedor);
      const perfil = await estrategia.obtenerPerfil(code);

      // El proveedor debe entregar un correo para vincular la cuenta (numeral 4.2)
      if (!perfil.correo) {
        throw crearError(
          `El proveedor ${proveedor} no entrego un correo. No es posible completar el ingreso sin correo`,
          400
        );
      }

      // Una sola cuenta por correo: crea o vincula (y anula contraseña si no verificada)
      const { cuenta } = await cuentaService.crearOVincularPorOAuth(perfil.correo, perfil.nombre);

      // Vincula la identidad del proveedor a la cuenta (si ya existe, no pasa nada)
      const identidad = await IdentidadOAuthRepository.buscar(perfil.proveedor, perfil.proveedorUsuarioId);
      if (!identidad) {
        await IdentidadOAuthRepository.vincular(cuenta.id, perfil.proveedor, perfil.proveedorUsuarioId);
      }

      // Codigo de un solo uso (maximo 5 minutos), guardado como hash
      const codigoApp = generarTokenAleatorio(32);
      const expiraEn = new Date(Date.now() + VENCIMIENTOS.CODIGO_OAUTH_MINUTOS * 60 * 1000);
      await OAuthRepository.guardarCodigoOAuth(hashSha256(codigoApp), cuenta.id, expiraEn);

      // Redirige al frontend web o al enlace profundo de la app con el codigo.
      // El JWT nunca viaja en la URL.
      const base = esNativo ? environment.appRedirectUrlNative : environment.appRedirectUrl;
      const destino = new URL(base);
      destino.searchParams.set('codigo', codigoApp);
      return destino.toString();
    } catch (error) {
      registrarError('OAuthService.completar', error);
      throw error;
    }
  }

  // Paso 6: la app cambia el codigo de un solo uso por el JWT
  async intercambiarPorToken(codigo) {
    try {
      const registro = await OAuthRepository.consumirCodigoOAuth(hashSha256(codigo));

      if (!registro) {
        throw crearError('El codigo es invalido, ya se uso o vencio', 401);
      }
      if (new Date(registro.expira_en) < new Date()) {
        throw crearError('El codigo es invalido, ya se uso o vencio', 401);
      }

      const cuenta = await cuentaService.perfil(registro.cuenta_id);
      return { token: cuentaService.emitirToken({ id: cuenta.id, correo: cuenta.correo }), cuenta };
    } catch (error) {
      registrarError('OAuthService.intercambiarPorToken', error);
      throw error;
    }
  }
}

module.exports = new OAuthService();
