// Controlador de PerfilSocial: interpreta la peticion HTTP, delega en el service y
// arma la respuesta. No contiene logica de negocio ni SQL.
const PerfilSocialService = require('../services/perfilSocialService');

const perfilSocialService = new PerfilSocialService();

// GET /api/perfiles-sociales -> lista todos los perfiles sociales
async function listar(req, res, next) {
  try {
    const perfiles = await perfilSocialService.listar();
    res.status(200).json(perfiles.map(p => p.toJSON()));
  } catch (error) {
    next(error);
  }
}

// GET /api/perfiles-sociales/persona/:personaId -> perfiles de una persona
async function listarPorPersona(req, res, next) {
  try {
    const perfiles = await perfilSocialService.listarPorPersona(req.params.personaId);
    res.status(200).json(perfiles.map(p => p.toJSON()));
  } catch (error) {
    next(error);
  }
}

// POST /api/perfiles-sociales -> crea un perfil social (409 si ya existe en esa red)
async function crear(req, res, next) {
  try {
    const perfil = await perfilSocialService.crear(req.body);
    res.status(201).json(perfil.toJSON());
  } catch (error) {
    next(error);
  }
}

// PUT /api/perfiles-sociales/:redSocialId/:personaId -> actualiza la url del perfil
async function actualizar(req, res, next) {
  try {
    const perfil = await perfilSocialService.actualizar(req.params.redSocialId, req.params.personaId, req.body);
    res.status(200).json(perfil.toJSON());
  } catch (error) {
    next(error);
  }
}

// DELETE /api/perfiles-sociales/:redSocialId/:personaId -> elimina el perfil
async function eliminar(req, res, next) {
  try {
    await perfilSocialService.eliminar(req.params.redSocialId, req.params.personaId);
    res.status(200).json({ mensaje: 'Perfil social eliminado correctamente' });
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, listarPorPersona, crear, actualizar, eliminar };
