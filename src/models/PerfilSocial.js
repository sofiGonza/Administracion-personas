// Clase de dominio que representa un Perfil Social de una persona en una red.
// La relacion es N:M: llave compuesta (redSocialId, personaId).
// Campos privados (#) con getters/setters que validan cada valor.
const { enteroPositivo, url, exigir } = require('../utils/sanitizers');
const { LIMITES } = require('../utils/constants');

class PerfilSocial {
  #redSocialId = null;
  #personaId = null;
  #urlPerfil = null;
  // Datos de la red (solo lectura, para armar respuestas): nombre de la red
  #nombreRed = null;

  constructor(redSocialId, personaId, urlPerfil, nombreRed = null) {
    if (redSocialId != null) this.redSocialId = redSocialId;
    if (personaId != null) this.personaId = personaId;
    if (urlPerfil != null) this.urlPerfil = urlPerfil;
    if (nombreRed != null) this.#nombreRed = nombreRed;
  }

  get redSocialId() {
    return this.#redSocialId;
  }

  set redSocialId(value) {
    this.#redSocialId = enteroPositivo(value, 'redSocialId');
  }

  get personaId() {
    return this.#personaId;
  }

  set personaId(value) {
    this.#personaId = enteroPositivo(value, 'personaId');
  }

  get urlPerfil() {
    return this.#urlPerfil;
  }

  set urlPerfil(value) {
    this.#urlPerfil = url(value, 'urlPerfil', LIMITES.URL);
  }

  get nombreRed() {
    return this.#nombreRed;
  }

  validarDatos() {
    exigir(this.#redSocialId, 'redSocialId');
    exigir(this.#personaId, 'personaId');
    exigir(this.#urlPerfil, 'urlPerfil');
  }

  toJSON() {
    return {
      redSocialId: this.#redSocialId,
      nombreRed: this.#nombreRed,
      personaId: this.#personaId,
      urlPerfil: this.#urlPerfil
    };
  }
}

module.exports = PerfilSocial;
