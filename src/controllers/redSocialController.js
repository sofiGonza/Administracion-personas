// Controlador de RedSocial: interpreta la peticion HTTP, delega en el service y arma
// la respuesta. No contiene logica de negocio ni SQL.
const RedSocialService = require('../services/redSocialService');

const redSocialService = new RedSocialService();

// GET /api/redes-sociales -> lista todas las redes sociales
async function listar(req, res, next) {
  try {
    const redes = await redSocialService.listar();
    res.status(200).json(redes.map(r => r.toJSON()));
  } catch (error) {
    next(error);
  }
}

// POST /api/redes-sociales -> crea una red social
async function crear(req, res, next) {
  try {
    const red = await redSocialService.crear(req.body);
    res.status(201).json(red.toJSON());
  } catch (error) {
    next(error);
  }
}

// PUT /api/redes-sociales/:id -> actualiza una red social
async function actualizar(req, res, next) {
  try {
    const red = await redSocialService.actualizar(req.params.id, req.body);
    res.status(200).json(red.toJSON());
  } catch (error) {
    next(error);
  }
}

// DELETE /api/redes-sociales/:id -> elimina una red social (409 si tiene perfiles)
async function eliminar(req, res, next) {
  try {
    await redSocialService.eliminar(req.params.id);
    res.status(200).json({ mensaje: 'Red social eliminada correctamente' });
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, crear, actualizar, eliminar };
