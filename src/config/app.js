// Aplicacion Express del microservicio de autenticacion.
const express = require('express');
const cors = require('cors');
const environment = require('./environment');
const rutas = require('../routes');
const errorHandler = require('../middleware/errorHandler');

const app = express();

app.use(cors({ origin: environment.cors.origin, credentials: false }));

app.use(express.json());

// Confirma que el servicio esta activo (lo exige el numeral 9.2)
app.get('/', (req, res) => {
  res.json({ servicio: 'srv-autenticacion', mensaje: 'Microservicio de autenticacion funcionando correctamente' });
});

app.use('/api', rutas);

// 404 para rutas inexistentes
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada', detalles: [] });
});

app.use(errorHandler);

module.exports = app;
