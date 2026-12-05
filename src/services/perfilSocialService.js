// Capa de servicios: logica de negocio y persistencia de PerfilSocial.
// Los servicios no contienen SQL: el acceso a datos vive en repositories/.
const PerfilSocialRepository = require('../repositories/perfilSocialRepository');
const RedSocialRepository = require('../repositories/redSocialRepository');
const PersonaRepository = require('../repositories/personaRepository');
const { crearError, registrarError } = require('../utils/helpers');
const PerfilSocial = require('../models/PerfilSocial');

class PerfilSocialService {
  async listar() {
    try {
      return await PerfilSocialRepository.listar();
    } catch (error) {
      registrarError('PerfilSocialService.listar', error);
      throw error;
    }
  }

  async listarPorPersona(personaId) {
    try {
      const persona = await PersonaRepository.buscarPorId(personaId);
      if (!persona) {
        throw crearError('Persona no encontrada', 404);
      }
      return await PerfilSocialRepository.listarPorPersona(personaId);
    } catch (error) {
      registrarError('PerfilSocialService.listarPorPersona', error);
      throw error;
    }
  }

  // Crea un perfil social. Regla de negocio: una persona no puede tener dos
  // perfiles en la misma red social. La llave primaria compuesta lo impide en la
  // base de datos (23505 -> 409); la comprobacion previa da un mensaje mas claro.
  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const perfil = new PerfilSocial(entrada.redSocialId, entrada.personaId, entrada.urlPerfil);
      perfil.validarDatos();

      await this.#validarReferencias(perfil);
      await this.#rechazarDuplicado(perfil.redSocialId, perfil.personaId);

      await PerfilSocialRepository.insertar(perfil);
      return await this.#buscar(perfil.redSocialId, perfil.personaId);
    } catch (error) {
      registrarError('PerfilSocialService.crear', error);
      throw error;
    }
  }

  // Actualiza la url de un perfil existente (la llave compuesta viene de la ruta)
  async actualizar(redSocialId, personaId, datos) {
    try {
      const entrada = datos ?? {};
      const existente = await this.#buscar(redSocialId, personaId);

      const perfil = new PerfilSocial(redSocialId, personaId, entrada.urlPerfil ?? existente.urlPerfil);
      perfil.validarDatos();

      await PerfilSocialRepository.actualizar(perfil);
      return await this.#buscar(redSocialId, personaId);
    } catch (error) {
      registrarError('PerfilSocialService.actualizar', error);
      throw error;
    }
  }

  async eliminar(redSocialId, personaId) {
    try {
      await this.#buscar(redSocialId, personaId);
      await PerfilSocialRepository.eliminar(redSocialId, personaId);
    } catch (error) {
      registrarError('PerfilSocialService.eliminar', error);
      throw error;
    }
  }

  // 400 si la red social o la persona referenciadas no existen
  async #validarReferencias(perfil) {
    const red = await RedSocialRepository.buscarPorId(perfil.redSocialId);
    if (!red) {
      throw crearError('La red social indicada no existe', 400);
    }
    const persona = await PersonaRepository.buscarPorId(perfil.personaId);
    if (!persona) {
      throw crearError('La persona indicada no existe', 400);
    }
  }

  // 409 si la persona ya tiene un perfil en esa red social
  async #rechazarDuplicado(redSocialId, personaId) {
    const existentes = await PerfilSocialRepository.listarPorPersona(personaId);
    if (existentes.some(p => Number(p.redSocialId) === Number(redSocialId))) {
      throw crearError('La persona ya tiene un perfil en esa red social', 409);
    }
  }

  async #buscar(redSocialId, personaId) {
    const perfiles = await PerfilSocialRepository.listarPorPersona(personaId);
    // Los ids de la ruta llegan como texto: se comparan como numeros.
    const perfil = perfiles.find(p => Number(p.redSocialId) === Number(redSocialId));
    if (!perfil) {
      throw crearError('Perfil social no encontrado', 404);
    }
    return perfil;
  }
}

module.exports = PerfilSocialService;
