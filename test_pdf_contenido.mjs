// Genera el PDF directamente con la clase y lo inspecciona por texto
const GeneradorPdfPersonas = require('./src/services/reportes/GeneradorPdfPersonas.js');
const datos = { personas: [
  { id: 1, nombreCompleto: 'Ana María Gómez Rodríguez', fechaNacimiento: '1990-04-15', edad: 36, ciudadDomicilio: 'Bogotá',
    telefonos: [{ numeroTelefono: '+573001112233', tipoTelefono: 'Celular', activo: 1 }],
    perfilesSociales: [{ nombreRed: 'LinkedIn', urlPerfil: 'https://www.linkedin.com/in/ana-gomez' }] },
  { id: 2, nombreCompleto: 'Julián Ñúñez Peña', fechaNacimiento: '2000-01-30', edad: 26, ciudadDomicilio: 'Bogotá',
    telefonos: [], perfilesSociales: [] }
]};
const g = new GeneradorPdfPersonas();
const b = await g.generar(datos, 'cuenta@correo.com');
require('fs').writeFileSync('test_reporte.pdf', b);
console.log('bytes:', b.length);
