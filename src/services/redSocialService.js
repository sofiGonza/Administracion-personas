// Capa de servicios: logica de negocio y persistencia de RedSocial.
// Los servicios no contienen SQL: el acceso a datos vive en repositories/.
const RedSocialRepository = require('../repositories/redSocialRepository');
const PerfilSocialRepository = require('../repositories/perfilSocialRepository');
const { crearError, registrarError } = require('../utils/helpers');
const RedSocial = require('../models/RedSocial');

class RedSocialService {
  async listar() {
    try {
      return await RedSocialRepository.listar();
    } catch (error) {
      registrarError('RedSocialService.listar', error);
      throw error;
    }
  }

  // Crea una red social. Un nombre duplicado lanza 23505 -> 409 en el errorHandler.
  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const redSocial = new RedSocial(null, entrada.nombre, entrada.url);
      redSocial.validarDatos();

      redSocial.id = await RedSocialRepository.insertar(redSocial);
      return await this.#buscar(redSocial.id);
    } catch (error) {
      registrarError('RedSocialService.crear', error);
      throw error;
    }
  }

  async actualizar(id, datos) {
    try {
      const entrada = datos ?? {};
      const existente = await this.#buscar(id);

      const redSocial = new RedSocial(
        existente.id,
        entrada.nombre ?? existente.nombre,
        entrada.url ?? existente.url
      );
      redSocial.validarDatos();

      await RedSocialRepository.actualizar(redSocial);
      return await this.#buscar(redSocial.id);
    } catch (error) {
      registrarError('RedSocialService.actualizar', error);
      throw error;
    }
  }

  // Regla de negocio: NO se puede eliminar una red social que tenga perfiles
  // sociales asociados (409).
  async eliminar(id) {
    try {
      await this.#buscar(id);

      const perfilesAsociados = await RedSocialRepository.contarPerfiles(id);
      if (perfilesAsociados > 0) {
        throw crearError(
          `No se puede eliminar la red social: tiene ${perfilesAsociados} perfil(es) asociado(s)`,
          409
        );
      }

      await RedSocialRepository.eliminar(id);
    } catch (error) {
      registrarError('RedSocialService.eliminar', error);
      throw error;
    }
  }

  async #buscar(id) {
    const redSocial = await RedSocialRepository.buscarPorId(id);
    if (!redSocial) {
      throw crearError('Red social no encontrada', 404);
    }
    return redSocial;
  }
}

module.exports = RedSocialService;
