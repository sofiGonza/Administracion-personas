// Carga las variables de entorno definidas en el archivo .env y las expone de forma
// centralizada para el resto de la aplicacion. Los valores por defecto permiten
// ejecutar el servicio en local sin completar todas las variables.
require('dotenv').config();

const environment = {
  db: {
    // URL completa de conexion (Supabase, pooler). Admite el parametro pgbouncer=true
    // para Vercel (modo transaction, puerto 6543).
    url: process.env.DATABASE_URL || '',
    ssl: (process.env.DB_SSL || 'true') === 'true'
  },
  server: {
    // En la nube la plataforma inyecta PORT; en local se usa SERVER_PORT.
    port: Number(process.env.PORT) || Number(process.env.SERVER_PORT) || 3000
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'clave-de-desarrollo-cambiar'
  },
  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:5500,http://localhost:8000,http://localhost:8081,http://localhost:19006,https://administracion-personas-frontend.onrender.com')
      .split(',')
      .map(origen => origen.trim())
  }
};

module.exports = environment;
