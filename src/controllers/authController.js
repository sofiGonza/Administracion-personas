// Controladores de autenticacion: interpretan la peticion HTTP, delegan en los
// services y arman la respuesta. Sin logica de negocio ni SQL.
const verificacionService = require('../services/verificacionService');
const cuentaService = require('../services/cuentaService');
const oauthService = require('../services/oauthService');
const environment = require('../config/environment');
const jwt = require('jsonwebtoken');
const { extraerToken } = require('../middleware/authMiddleware');
const { crearError } = require('../utils/helpers');

// POST /api/auth/registro -> 201 y envio de la verificacion. 409 si el correo ya existe.
async function registrar(req, res, next) {
  try {
    const resultado = await verificacionService.registrar(req.body);
    res.status(201).json({
      mensaje: resultado.aviso,
      cuenta: resultado.cuenta.toJSON()
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/verificar (codigo) -> 200. 400 si es invalido, ya se uso o vencio.
async function verificar(req, res, next) {
  try {
    const resultado = await verificacionService.verificarConCodigo(req.body.correo, req.body.codigo);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/verificar?token=... (enlace de 24 horas) -> 200. 400 si es invalido.
async function verificarEnlace(req, res, next) {
  try {
    const resultado = await verificacionService.verificarConEnlace(req.query.token);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/reenviar-verificacion -> 200
async function reenviarVerificacion(req, res, next) {
  try {
    const resultado = await verificacionService.reenviar(req.body.correo);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login -> 200 con el token. 401 credenciales. 403 sin verificar.
async function login(req, res, next) {
  try {
    const resultado = await cuentaService.iniciarSesion(req.body.correo, req.body.password);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/perfil -> 200 con los datos de la cuenta, sin informacion sensible.
// Middleware local que verifica el propio token del servicio (numeral 4.4).
async function perfil(req, res, next) {
  try {
    const token = extraerToken(req);
    if (!token) {
      throw crearError('Token no proporcionado', 401);
    }

    let payload;
    try {
      payload = jwt.verify(token, environment.jwt.secret, { algorithms: ['HS256'] });
    } catch {
      throw crearError('Token invalido o expirado', 401);
    }

    const perfilCuenta = await cuentaService.perfil(payload.sub);
    res.status(200).json(perfilCuenta);
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/google -> redireccion al proveedor
function iniciarOAuth(req, res, next, proveedor) {
  (async () => {
    try {
      // Destino opcional: la app movil pide volver a su enlace profundo. Se
      // compara con el valor configurado para no aceptar redirects arbitrarios.
      const solicitado = String(req.query.redirect || '').trim();
      const destino = solicitado && solicitado === environment.appRedirectUrlNative ? 'nativo' : 'web';
      const url = await oauthService.iniciar(proveedor, destino);
      return res.redirect(url);
    } catch (error) {
      next(error);
    }
  })();
}

// Callbacks de los proveedores -> redirigen a APP_REDIRECT_URL con el codigo de un
// solo uso (en JSON si el flujo fallo, para que el error sea claro).
async function callbackOAuth(req, res, next, proveedor) {
  try {
    const urlDestino = await oauthService.completar(proveedor, req.query.code, req.query.state);
    return res.redirect(urlDestino);
  } catch (error) {
    // Error claro y controlado (cancelacion, falta de correo, state invalido)
    return res.status(error.statusCode || 400).json({ error: error.message, detalles: error.detalles || [] });
  }
}

// GET /api/auth/oauth/resultado: ruta de prueba que muestra el codigo recibido
// (la entrega configura APP_REDIRECT_URL aqui; para la app se cambia al enlace profundo).
function resultadoOAuth(req, res) {
  const codigo = req.query.codigo || '';
  res.status(200).json({
    mensaje: 'Intercambie este codigo por su token en POST /api/auth/oauth/token con el body { "codigo": "..." }',
    codigo
  });
}

// POST /api/auth/oauth/token { codigo } -> 200 con el token. 401 si el codigo es
// invalido, ya se uso o vencio.
async function tokenOAuth(req, res, next) {
  try {
    const resultado = await oauthService.intercambiarPorToken(req.body.codigo);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  registrar,
  verificar,
  verificarEnlace,
  reenviarVerificacion,
  login,
  perfil,
  iniciarGoogle: (req, res, next) => iniciarOAuth(req, res, next, 'google'),
  callbackGoogle: (req, res, next) => callbackOAuth(req, res, next, 'google'),
  resultadoOAuth,
  tokenOAuth
};
