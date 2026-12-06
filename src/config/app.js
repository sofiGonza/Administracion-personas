// Aplicacion Express del microservicio de gestion de personal.
// Organizacion por capas: rutas -> middleware -> controladores -> services -> modelos.
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const environment = require('./environment');
const rutas = require('../routes');
const openapi = require('../docs/openapi');
const errorHandler = require('../middleware/errorHandler');

const app = express();

app.use(cors({ origin: environment.cors.origin, credentials: false }));

app.use(express.json());

// Confirma que el servicio esta activo (lo exige el numeral 9.2)
app.get('/', (req, res) => {
  res.json({ servicio: 'srv-gestion', mensaje: 'Microservicio de gestion de personal funcionando correctamente' });
});

// Documentacion interactiva (Swagger UI) y especificacion OpenAPI en JSON.
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'API Gestion de personal' }));
app.get('/api-docs.json', (req, res) => res.json(openapi));
app.get('/docs', (req, res) => res.redirect('/api-docs/'));

app.use('/api', rutas);

// 404 para rutas inexistentes
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada', detalles: [] });
});

app.use(errorHandler);

module.exports = app;
