// Modelo de dominio: Cuenta de acceso. Campos privados (#) con getters/setters que
// validan. Las respuestas de la API NUNCA incluyen passwordHash (toJSON lo omite).
const { crearError, normalizarCorreo } = require('../utils/helpers');
const { textoRequerido, enteroPositivo, exigir } = require('../utils/sanitizers');
const { PATRON_CORREO } = require('../utils/validators');
const { LIMITES } = require('../utils/constants');

class Cuenta {
  #id = null;
  #correo = null;
  #nombre = null;
  #passwordHash = null;
  #verificado = false;

  constructor(id, correo, nombre, passwordHash = null, verificado = false) {
    if (id != null) this.id = id;
    if (correo != null) this.correo = correo;
    if (nombre != null) this.nombre = nombre;
    if (passwordHash != null) this.#passwordHash = passwordHash;
    if (verificado != null) this.#verificado = Boolean(verificado);
  }

  get id() {
    return this.#id;
  }

  set id(value) {
    this.#id = enteroPositivo(value, 'id');
  }

  get correo() {
    return this.#correo;
  }

  // Se guarda sin espacios y en minusculas (regla 8.3)
  set correo(value) {
    const correo = normalizarCorreo(textoRequerido(value, 'correo', LIMITES.CORREO));
    if (!PATRON_CORREO.test(correo)) {
      throw crearError('El campo correo debe ser un correo valido', 400);
    }
    this.#correo = correo;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(value) {
    this.#nombre = textoRequerido(value, 'nombre', LIMITES.NOMBRE);
  }

  get passwordHash() {
    return this.#passwordHash;
  }

  // Recibe SOLO el hash ya calculado; el texto plano nunca toca este modelo
  set passwordHash(hashCalculado) {
    this.#passwordHash = typeof hashCalculado === 'string' && hashCalculado ? hashCalculado : null;
  }

  // Anula la contraseña (cuenta creada o asumida via OAuth)
  anularPassword() {
    this.#passwordHash = null;
  }

  get verificado() {
    return this.#verificado;
  }

  set verificado(value) {
    this.#verificado = Boolean(value);
  }

  validarIdentificador() {
    exigir(this.#id, 'id');
  }

  validarRegistro() {
    exigir(this.#correo, 'correo');
    exigir(this.#nombre, 'nombre');
    exigir(this.#passwordHash, 'passwordHash');
  }

  // Representacion segura para la API: sin hash ni secretos (numeral 8.4)
  toJSON() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      verificado: this.#verificado
    };
  }
}

module.exports = Cuenta;
