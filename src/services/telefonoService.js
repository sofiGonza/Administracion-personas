// Capa de servicios: logica de negocio y persistencia de Telefono.
// Los servicios no contienen SQL: el acceso a datos vive en repositories/.
const TelefonoRepository = require('../repositories/telefonoRepository');
const PersonaRepository = require('../repositories/personaRepository');
const { crearError, registrarError } = require('../utils/helpers');
const Telefono = require('../models/Telefono');

class TelefonoService {
  async listar() {
    try {
      return await TelefonoRepository.listar();
    } catch (error) {
      registrarError('TelefonoService.listar', error);
      throw error;
    }
  }

  async listarPorPersona(personaId) {
    try {
      const persona = await PersonaRepository.buscarPorId(personaId);
      if (!persona) {
        throw crearError('Persona no encontrada', 404);
      }
      return await TelefonoRepository.listarPorPersona(personaId);
    } catch (error) {
      registrarError('TelefonoService.listarPorPersona', error);
      throw error;
    }
  }

  // Crea un telefono. Si la personaId no existe, el repository lanza el error
  // de llave foranea (23503) y el errorHandler lo traduce a 400.
  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const telefono = new Telefono(
        null,
        entrada.numeroTelefono,
        entrada.tipoTelefono,
        entrada.personaId,
        entrada.activo ?? 1
      );
      telefono.validarDatos();

      const persona = await PersonaRepository.buscarPorId(telefono.personaId);
      if (!persona) {
        throw crearError('La persona indicada no existe', 400);
      }

      telefono.id = await TelefonoRepository.insertar(telefono);
      return await this.#buscar(telefono.id);
    } catch (error) {
      registrarError('TelefonoService.crear', error);
      throw error;
    }
  }

  async actualizar(id, datos) {
    try {
      const entrada = datos ?? {};
      const existente = await this.#buscar(id);

      const telefono = new Telefono(
        existente.id,
        entrada.numeroTelefono ?? existente.numeroTelefono,
        entrada.tipoTelefono ?? existente.tipoTelefono,
        existente.personaId,
        entrada.activo ?? existente.activo
      );
      telefono.validarDatos();

      await TelefonoRepository.actualizar(telefono);
      return await this.#buscar(telefono.id);
    } catch (error) {
      registrarError('TelefonoService.actualizar', error);
      throw error;
    }
  }

  async eliminar(id) {
    try {
      await this.#buscar(id);
      await TelefonoRepository.eliminar(id);
    } catch (error) {
      registrarError('TelefonoService.eliminar', error);
      throw error;
    }
  }

  async #buscar(id) {
    const telefono = await TelefonoRepository.buscarPorId(id);
    if (!telefono) {
      throw crearError('Telefono no encontrado', 404);
    }
    return telefono;
  }
}

module.exports = TelefonoService;
