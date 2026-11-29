// Punto de entrada del microservicio de reportes: arranca el servidor HTTP con la
// app de Express definida en config/app.js. No tiene base de datos.
const app = require('./config/app');
const environment = require('./config/environment');

const PUERTO = environment.server.port;

app.listen(PUERTO, () => {
  console.log(`[srv-reportes] Servidor escuchando en http://localhost:${PUERTO}`);
  console.log(`[srv-reportes] Datos de srv-gestion en: ${environment.gestion.url}`);
});
