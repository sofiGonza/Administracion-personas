// Clase de dominio que representa un Telefono.
// Campos privados (#) con getters/setters que validan cada valor.
const { textoRequerido, enteroPositivo, indicador, exigir } = require('../utils/sanitizers');
const { crearError } = require('../utils/helpers');
const { TIPOS_TELEFONO, PATRON_TELEFONO, LIMITES } = require('../utils/constants');

class Telefono {
  #id = null;
  #numeroTelefono = null;
  #tipoTelefono = null;
  #personaId = null;
  #activo = null;

  constructor(id, numeroTelefono, tipoTelefono, personaId, activo = 1) {
    if (id != null) this.id = id;
    if (numeroTelefono != null) this.numeroTelefono = numeroTelefono;
    if (tipoTelefono != null) this.tipoTelefono = tipoTelefono;
    if (personaId != null) this.personaId = personaId;
    if (activo != null) this.activo = activo;
  }

  get id() {
    return this.#id;
  }

  set id(value) {
    this.#id = enteroPositivo(value, 'id');
  }

  get numeroTelefono() {
    return this.#numeroTelefono;
  }

  // Entre 7 y 15 digitos, admitiendo un + inicial (regla 8.3)
  set numeroTelefono(value) {
    const numero = textoRequerido(value, 'numeroTelefono', LIMITES.TELEFONO);
    if (!PATRON_TELEFONO.test(numero.replace(/[\s-]/g, ''))) {
      throw crearError('El campo numeroTelefono debe tener entre 7 y 15 digitos (admite un + inicial)', 400);
    }
    this.#numeroTelefono = numero;
  }

  get tipoTelefono() {
    return this.#tipoTelefono;
  }

  // Solo los tipos de la lista permitida
  set tipoTelefono(value) {
    const tipo = textoRequerido(value, 'tipoTelefono', 10);
    if (!TIPOS_TELEFONO.includes(tipo)) {
      throw crearError(`El campo tipoTelefono debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`, 400);
    }
    this.#tipoTelefono = tipo;
  }

  get personaId() {
    return this.#personaId;
  }

  set personaId(value) {
    this.#personaId = enteroPositivo(value, 'personaId');
  }

  get activo() {
    return this.#activo;
  }

  set activo(value) {
    this.#activo = indicador(value, 'activo');
  }

  validarIdentificador() {
    exigir(this.#id, 'id');
  }

  validarDatos() {
    exigir(this.#numeroTelefono, 'numeroTelefono');
    exigir(this.#tipoTelefono, 'tipoTelefono');
    exigir(this.#personaId, 'personaId');
  }

  toJSON() {
    return {
      id: this.#id,
      numeroTelefono: this.#numeroTelefono,
      tipoTelefono: this.#tipoTelefono,
      personaId: this.#personaId,
      activo: this.#activo
    };
  }
}

module.exports = Telefono;
