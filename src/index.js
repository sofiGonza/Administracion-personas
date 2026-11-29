// Punto de entrada del microservicio de autenticacion.
const app = require('./config/app');
const environment = require('./config/environment');
const { verificarConexion } = require('./config/database');

const PUERTO = environment.server.port;

app.listen(PUERTO, async () => {
  console.log(`[srv-autenticacion] Servidor escuchando en http://localhost:${PUERTO}`);
  await verificarConexion();
});
