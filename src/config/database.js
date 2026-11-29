// Patron SINGLETON: una unica instancia de pool de conexiones a PostgreSQL se crea
// al cargar este modulo (Node cachea el require) y se reutiliza en todo el servicio.
// Usar el paquete postgres con plantillas sql`...${valor}` envia los valores como
// parametros separados del texto SQL (nunca concatenados).
const postgres = require('postgres');
const environment = require('./environment');

// prepare: false es obligatorio con el pooler en modo transaction (Vercel, puerto 6543)
const sql = postgres(environment.db.url, {
  prepare: false,
  ssl: environment.db.ssl ? 'require' : false,
  max: 10
});

// Verifica la conexion al arrancar el servicio y muestra un mensaje claro.
async function verificarConexion() {
  try {
    await sql`SELECT 1`;
    console.log('Conexion a PostgreSQL exitosa');
  } catch (error) {
    console.error('No fue posible conectar a la base de datos:', error.message);
  }
}

module.exports = { sql, verificarConexion };
