// ============================================================
// PATRON STRATEGY + FACTORY METHOD: una estrategia por metodo de
// ingreso externo (Google, Facebook). Cada estrategia conoce las URLs
// y el intercambio de tokens de su proveedor; la fabrica entrega la
// estrategia segun el nombre. Agregar otro proveedor (ej. Microsoft)
// no cambia el flujo de autenticacion.
// ============================================================
const environment = require('../../config/environment');
const { crearError, registrarError } = require('../../utils/helpers');
const { adaptarPerfilGoogle, adaptarPerfilFacebook } = require('./adapters');

// ---------------------- Google ----------------------
class EstrategiaGoogle {
  get proveedor() {
    return 'google';
  }

  get scope() {
    return 'openid email profile'; // solo los datos necesarios (numeral 4.2)
  }

  construirUrlAutorizacion(state) {
    const params = new URLSearchParams({
      client_id: environment.google.clientId,
      redirect_uri: environment.google.redirectUri,
      response_type: 'code',
      scope: this.scope,
      state,
      access_type: 'online',
      prompt: 'select_account'
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  // Intercambia el authorization_code por tokens y trae el perfil
  async obtenerPerfil(code) {
    try {
      const respuestaToken = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: environment.google.clientId,
          client_secret: environment.google.clientSecret,
          redirect_uri: environment.google.redirectUri,
          grant_type: 'authorization_code'
        })
      });

      const tokens = await respuestaToken.json();
      if (!respuestaToken.ok || !tokens.access_token) {
        throw crearError('Google no acepto el codigo de autorizacion', 502);
      }

      const respuestaPerfil = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
        headers: { Authorization: `Bearer ${tokens.access_token}` }
      });
      const perfil = await respuestaPerfil.json();
      if (!respuestaPerfil.ok) {
        throw crearError('Google no entrego los datos del perfil', 502);
      }

      return adaptarPerfilGoogle(perfil);
    } catch (error) {
      if (error.statusCode) throw error;
      registrarError('EstrategiaGoogle.obtenerPerfil', error);
      throw crearError('No fue posible completar el ingreso con Google', 502);
    }
  }
}

// ---------------------- Facebook ----------------------
class EstrategiaFacebook {
  get proveedor() {
    return 'facebook';
  }

  get scope() {
    return 'email,public_profile'; // solo los datos necesarios (numeral 4.2)
  }

  construirUrlAutorizacion(state) {
    const params = new URLSearchParams({
      client_id: environment.facebook.clientId,
      redirect_uri: environment.facebook.redirectUri,
      response_type: 'code',
      scope: this.scope,
      state
    });
    return `https://www.facebook.com/v19.0/dialog/oauth?${params.toString()}`;
  }

  async obtenerPerfil(code) {
    try {
      const respuestaToken = await fetch(
        `https://graph.facebook.com/v19.0/oauth/access_token?${new URLSearchParams({
          code,
          client_id: environment.facebook.clientId,
          client_secret: environment.facebook.clientSecret,
          redirect_uri: environment.facebook.redirectUri
        })}`
      );

      const tokens = await respuestaToken.json();
      if (!respuestaToken.ok || !tokens.access_token) {
        throw crearError('Facebook no acepto el codigo de autorizacion', 502);
      }

      // Depurar el token y pedir solo email y public_profile
      const respuestaPerfil = await fetch(
        `https://graph.facebook.com/me?${new URLSearchParams({
          fields: 'id,name,email',
          access_token: tokens.access_token
        })}`
      );
      const perfil = await respuestaPerfil.json();
      if (!respuestaPerfil.ok) {
        throw crearError('Facebook no entrego los datos del perfil', 502);
      }

      return adaptarPerfilFacebook(perfil);
    } catch (error) {
      if (error.statusCode) throw error;
      registrarError('EstrategiaFacebook.obtenerPerfil', error);
      throw crearError('No fue posible completar el ingreso con Facebook', 502);
    }
  }
}

// FACTORY METHOD: crea la estrategia segun el proveedor
function crearEstrategia(proveedor) {
  switch (proveedor) {
    case 'google':
      return new EstrategiaGoogle();
    case 'facebook':
      return new EstrategiaFacebook();
    default:
      throw crearError(`Proveedor OAuth no soportado: ${proveedor}`, 400);
  }
}

module.exports = { crearEstrategia, EstrategiaGoogle, EstrategiaFacebook };
