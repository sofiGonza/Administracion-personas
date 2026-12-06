// Carga las variables de entorno definidas en el archivo .env y las expone de forma
// centralizada para el resto de la aplicacion. Los valores por defecto permiten
// ejecutar el servicio en local sin completar todas las variables.
require('dotenv').config();

// Origenes que siempre deben funcionar (frontend web local y desplegado).
// CORS_ORIGIN puede agregar mas, pero no quitar estos: asi una variable
// desactualizada en Render no rompe el login del frontend publicado.
const ORIGENES_WEB = [
  'http://localhost:5500',
  'http://localhost:8000',
  'http://localhost:8081',
  'http://localhost:19006',
  'https://administracion-personas-frontend.onrender.com'
];

function origenesPermitidos() {
  const configurados = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map(origen => origen.trim())
    .filter(Boolean);
  const lista = [...new Set([...ORIGENES_WEB, ...configurados])];
  return lista.includes('*') ? '*' : lista;
}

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
    origin: origenesPermitidos()
  }
};

module.exports = environment;
