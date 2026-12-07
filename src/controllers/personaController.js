// Controlador de Persona: interpreta la peticion HTTP, delega en el service y arma la
// respuesta. No contiene logica de negocio ni SQL (separacion de capas).
const PersonaService = require('../services/personaService');

const personaService = new PersonaService();

// GET /api/usuarios -> lista todas las personas, activas e inactivas
// (vista resumen, sin relaciones; las inactivas conservan su estado = 0)
async function listar(req, res, next) {
  try {
    const personas = await personaService.listar();
    res.status(200).json(personas.map(p => p.toJSON()));
  } catch (error) {
    next(error);
  }
}

// GET /api/usuarios/:id -> detalle completo (con telefonos y perfiles sociales)
async function obtener(req, res, next) {
  try {
    const persona = await personaService.obtenerDetalle(req.params.id);
    res.status(200).json(persona.toJSON());
  } catch (error) {
    next(error);
  }
}

// POST /api/usuarios -> crea una nueva persona
async function crear(req, res, next) {
  try {
    const persona = await personaService.crear(req.body);
    res.status(201).json(persona.toJSON());
  } catch (error) {
    next(error);
  }
}

// PUT /api/usuarios/:id -> actualiza una persona existente
async function actualizar(req, res, next) {
  try {
    const persona = await personaService.actualizar(req.params.id, req.body);
    res.status(200).json(persona.toJSON());
  } catch (error) {
    next(error);
  }
}

// DELETE /api/usuarios/:id -> borrado logico (estado = 0)
async function eliminar(req, res, next) {
  try {
    await personaService.eliminar(req.params.id);
    res.status(200).json({ mensaje: 'Persona desactivada correctamente' });
  } catch (error) {
    next(error);
  }
}

// GET /api/usuarios/reporte-datos -> datos consolidados para srv-reportes
// (todas las personas activas con telefonos y perfiles en una sola respuesta)
async function datosReporte(req, res, next) {
  try {
    const personas = await personaService.obtenerDatosReporte();
    res.status(200).json({
      generadoPor: req.cuenta.correo,
      total: personas.length,
      personas: personas.map(p => p.toJSON())
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar, datosReporte };
