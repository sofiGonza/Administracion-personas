// Clase de dominio que representa una Red Social (catalogo).
// Campos privados (#) con getters/setters que validan cada valor.
const { textoRequerido, enteroPositivo, url, exigir } = require('../utils/sanitizers');
const { LIMITES } = require('../utils/constants');

class RedSocial {
  #id = null;
  #nombre = null;
  #url = null;

  constructor(id, nombre, urlSitio) {
    if (id != null) this.id = id;
    if (nombre != null) this.nombre = nombre;
    if (urlSitio != null) this.url = urlSitio;
  }

  get id() {
    return this.#id;
  }

  set id(value) {
    this.#id = enteroPositivo(value, 'id');
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(value) {
    this.#nombre = textoRequerido(value, 'nombre', LIMITES.TEXTO_CORTO);
  }

  get url() {
    return this.#url;
  }

  set url(value) {
    this.#url = url(value, 'url', LIMITES.URL);
  }

  validarIdentificador() {
    exigir(this.#id, 'id');
  }

  validarDatos() {
    exigir(this.#nombre, 'nombre');
    exigir(this.#url, 'url');
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      url: this.#url
    };
  }
}

module.exports = RedSocial;
