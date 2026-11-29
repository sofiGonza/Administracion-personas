// ============================================================
// PATRON FACADE: un solo metodo, generarReporte(), esconde todo el
// proceso (pedir los datos a gestion de personal, organizarlos y
// dibujar el PDF). Los controladores solo llaman a esta fachada.
// ============================================================
const { obtenerDatosPersonas } = require('./gestionClient');
const { crearGenerador } = require('./reportes/fabricaGeneradores');
const { crearError, registrarError } = require('../utils/helpers');

class ReporteFacade {
  // Genera el PDF del personal: consulta a srv-gestion reenviando el token del
  // usuario y delega el dibujo al generador creado por la fabrica.
  async generarReporte(tipo, token, correoCuenta) {
    try {
      // 1. Obtener los datos del otro microservicio (nunca consulta la base de datos)
      const datos = await obtenerDatosPersonas(token);

      // 2. Crear el generador segun el tipo pedido (Factory Method)
      const generador = crearGenerador(tipo);

      // 3. Generar el PDF en memoria
      const buffer = await generador.generar(datos, correoCuenta);

      if (!buffer || buffer.length === 0) {
        throw crearError('No fue posible generar el reporte', 500);
      }

      // 4. Nombre del archivo: reporte_personas_AAAA-MM-DD.pdf (numeral 6.3)
      const fecha = new Date();
      const fechaArchivo = [
        fecha.getFullYear(),
        String(fecha.getMonth() + 1).padStart(2, '0'),
        String(fecha.getDate()).padStart(2, '0')
      ].join('-');

      return { buffer, nombreArchivo: `reporte_${tipo}_${fechaArchivo}.pdf` };
    } catch (error) {
      registrarError('ReporteFacade.generarReporte', error);
      throw error;
    }
  }
}

module.exports = ReporteFacade;
