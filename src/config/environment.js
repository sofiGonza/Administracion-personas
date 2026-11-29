// Carga las variables de entorno definidas en el archivo .env y las expone de forma
// centralizada para el resto de la aplicacion.
require('dotenv').config();

const environment = {
  gestion: {
    // Direccion base de srv-gestion, configurable por variable de entorno (regla A5)
    url: (process.env.GESTION_URL || 'http://localhost:3000').replace(/\/+$/, ''),
    timeoutMs: Number(process.env.GESTION_TIMEOUT_MS) || 20000
  },
  server: {
    // En la nube la plataforma inyecta PORT; en local se usa SERVER_PORT.
    port: Number(process.env.PORT) || Number(process.env.SERVER_PORT) || 3002
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'clave-de-desarrollo-cambiar'
  },
  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:5500,http://localhost:8000')
      .split(',')
      .map(origen => origen.trim())
  }
};

module.exports = environment;
