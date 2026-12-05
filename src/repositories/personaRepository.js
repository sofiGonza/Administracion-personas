// ============================================================
// PATRON REPOSITORY: aisla el acceso a los datos (SQL) del resto
// de la aplicacion. Los services no conocen SQL: piden objetos al
// repositorio. Todo el SQL usa plantillas sql`...${valor}` del
// paquete postgres (valores siempre como parametros, nunca
// concatenados).
// ============================================================
const { sql } = require('../config/database');
const Persona = require('../models/Persona');

const PersonaRepository = {
  // Convierte una fila (snake_case) en una instancia de Persona.
  // La columna edad no existe en PostgreSQL: el objeto la calcula.
  mapearFila(fila) {
    return new Persona(
      fila.id,
      fila.primer_nombre,
      fila.segundo_nombre,
      fila.primer_apellido,
      fila.segundo_apellido,
      fila.fecha_nacimiento,
      fila.ciudad_domicilio,
      fila.estado
    );
  },

  async listarActivos() {
    const filas = await sql`
      SELECT id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
             fecha_nacimiento::text AS fecha_nacimiento, ciudad_domicilio, estado
      FROM personal_management.persona
      WHERE estado = 1
      ORDER BY id DESC`;
    return filas.map(fila => this.mapearFila(fila));
  },

  async listarTodas() {
    const filas = await sql`
      SELECT id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
             fecha_nacimiento::text AS fecha_nacimiento, ciudad_domicilio, estado
      FROM personal_management.persona
      ORDER BY id DESC`;
    return filas.map(fila => this.mapearFila(fila));
  },

  async buscarPorId(id) {
    const filas = await sql`
      SELECT id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
             fecha_nacimiento::text AS fecha_nacimiento, ciudad_domicilio, estado
      FROM personal_management.persona
      WHERE id = ${id}`;
    return filas.length === 0 ? null : this.mapearFila(filas[0]);
  },

  async insertar(persona) {
    const [fila] = await sql`
      INSERT INTO personal_management.persona
        (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, fecha_nacimiento, ciudad_domicilio, estado)
      VALUES
        (${persona.primerNombre}, ${persona.segundoNombre}, ${persona.primerApellido},
         ${persona.segundoApellido}, ${persona.getFechaNacimientoISO()}, ${persona.ciudadDomicilio}, ${persona.estado})
      RETURNING id`;
    return fila.id;
  },

  async actualizarDatos(persona) {
    await sql`
      UPDATE personal_management.persona
      SET primer_nombre = ${persona.primerNombre},
          segundo_nombre = ${persona.segundoNombre},
          primer_apellido = ${persona.primerApellido},
          segundo_apellido = ${persona.segundoApellido},
          fecha_nacimiento = ${persona.getFechaNacimientoISO()},
          ciudad_domicilio = ${persona.ciudadDomicilio}
      WHERE id = ${persona.id}`;
  },

  // Borrado logico: estado = 0. Las tablas telefono y perfil_social referencian
  // a persona, asi que el borrado fisico no es posible sin perder relaciones.
  async actualizarEstado(id, estado) {
    await sql`
      UPDATE personal_management.persona
      SET estado = ${estado}
      WHERE id = ${id}`;
  }
};

module.exports = PersonaRepository;
