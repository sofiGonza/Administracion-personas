// Capa de servicios: logica de negocio y persistencia de Persona.
//
// Encapsulamiento: los datos externos (req.body / req.params) nunca llegan a la base
// de datos directamente. Cada operacion:
//   1. crea una Persona con esos datos (sus setters validan cada valor)
//   2. pide al repository la operacion, leyendo los atributos del objeto con los getters
//
// Los servicios no contienen SQL: el acceso a datos vive en repositories/ (patron Repository).
const PersonaRepository = require('../repositories/personaRepository');
const TelefonoRepository = require('../repositories/telefonoRepository');
const PerfilSocialRepository = require('../repositories/perfilSocialRepository');
const { crearError, registrarError } = require('../utils/helpers');

class PersonaService {
  // Lista todas las personas, activas e inactivas, sin cargar sus relaciones
  // (vista resumen). Las inactivas se conservan por el borrado logico y se
  // muestran con su estado para poder contarlas en el resumen.
  async listar() {
    try {
      const personas = await PersonaRepository.listarTodas();
      return personas;
    } catch (error) {
      registrarError('PersonaService.listar', error);
      throw error;
    }
  }

  // Obtiene el detalle completo de una persona, con telefonos y perfiles sociales
  async obtenerDetalle(id) {
    try {
      const consulta = await this.#buscar(id);
      return consulta;
    } catch (error) {
      registrarError('PersonaService.obtenerDetalle', error);
      throw error;
    }
  }

  // Detalle con relaciones: telefonos y perfiles de una persona activa
  async #buscar(id) {
    const persona = await PersonaRepository.buscarPorId(id);
    if (!persona) {
      throw crearError('Persona no encontrada', 404);
    }

    const telefonos = await TelefonoRepository.listarPorPersona(persona.id);
    telefonos.forEach(telefono => persona.agregarTelefono(telefono));

    const perfiles = await PerfilSocialRepository.listarPorPersona(persona.id);
    perfiles.forEach(perfil => persona.agregarPerfilSocial(perfil));

    return persona;
  }

  // Crea una nueva persona. La edad la calcula el propio objeto a partir de la fecha
  // de nacimiento; el estado inicial (1) lo asigna el servidor, nunca el cliente.
  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const persona = new (require('../models/Persona'))(
        null,
        entrada.primerNombre,
        entrada.segundoNombre,
        entrada.primerApellido,
        entrada.segundoApellido,
        entrada.fechaNacimiento,
        entrada.ciudadDomicilio,
        1 // el estado no se toma del cliente (regla 8.3)
      );
      persona.validarDatos();

      persona.id = await PersonaRepository.insertar(persona);
      return await this.#buscar(persona.id);
    } catch (error) {
      registrarError('PersonaService.crear', error);
      throw error;
    }
  }

  // Actualiza los datos personales de una persona existente.
  // Los campos ausentes conservan el valor actual: PUT acepta actualizaciones
  // parciales, igual que los demas recursos.
  async actualizar(id, datos) {
    try {
      const entrada = datos ?? {};
      const existente = await this.#existe(id); // 404 si no existe
      const Persona = require('../models/Persona');
      const persona = new Persona(
        id,
        entrada.primerNombre ?? existente.primerNombre,
        entrada.segundoNombre ?? existente.segundoNombre,
        entrada.primerApellido ?? existente.primerApellido,
        entrada.segundoApellido ?? existente.segundoApellido,
        entrada.fechaNacimiento ?? existente.getFechaNacimientoISO(),
        entrada.ciudadDomicilio ?? existente.ciudadDomicilio
      );
      persona.validarIdentificador();
      persona.validarDatos();

      await PersonaRepository.actualizarDatos(persona);
      return await this.#buscar(persona.id);
    } catch (error) {
      registrarError('PersonaService.actualizar', error);
      throw error;
    }
  }

  // "Elimina" una persona mediante borrado logico (estado = 0)
  async eliminar(id) {
    try {
      await this.#existe(id);
      await PersonaRepository.actualizarEstado(id, 0);
    } catch (error) {
      registrarError('PersonaService.eliminar', error);
      throw error;
    }
  }

  // Lanza 404 si la persona no existe
  async #existe(id) {
    const persona = await PersonaRepository.buscarPorId(id);
    if (!persona) {
      throw crearError('Persona no encontrada', 404);
    }
    return persona;
  }

  // ---------------------------------------------------------------
  // Datos consolidados para el microservicio de reportes:
  // devuelve todas las personas activas con sus telefonos y perfiles
  // en una sola respuesta (evita que reportes haga N llamadas).
  // ---------------------------------------------------------------
  async obtenerDatosReporte() {
    try {
      const personas = await PersonaRepository.listarActivos();

      const telefonos = await TelefonoRepository.listar();
      const perfiles = await PerfilSocialRepository.listar();

      for (const persona of personas) {
        telefonos.filter(t => t.personaId === persona.id).forEach(t => persona.agregarTelefono(t));
        perfiles.filter(p => p.personaId === persona.id).forEach(p => persona.agregarPerfilSocial(p));
      }

      return personas;
    } catch (error) {
      registrarError('PersonaService.obtenerDatosReporte', error);
      throw error;
    }
  }
}

module.exports = PersonaService;
