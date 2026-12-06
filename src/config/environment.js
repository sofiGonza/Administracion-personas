// Carga las variables de entorno definidas en el archivo .env y las expone de forma
// centralizada para el resto de la aplicacion.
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
  gestion: {
    // Direccion base de srv-gestion, configurable por variable de entorno (regla A5).
    // Si no existe GESTION_URL en Render, usa la direccion publica de este proyecto;
    // en local cae a localhost. La variable de entorno siempre tiene prioridad.
    url: (
      process.env.GESTION_URL ||
      (process.env.RENDER
        ? 'https://administracion-personas-1.onrender.com'
        : 'http://localhost:3000')
    ).trim().replace(/\/+$/, ''),
    timeoutMs: Number(process.env.GESTION_TIMEOUT_MS) || 45000
  },
  server: {
    // En la nube la plataforma inyecta PORT; en local se usa SERVER_PORT.
    port: Number(process.env.PORT) || Number(process.env.SERVER_PORT) || 3002
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'clave-de-desarrollo-cambiar'
  },
  cors: {
    origin: origenesPermitidos()
  }
};

module.exports = environment;
