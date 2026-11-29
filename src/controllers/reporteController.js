// Controlador del reporte: interpreta la peticion HTTP, delega en la fachada y arma
// la respuesta. No contiene logica de negocio, ni SQL, ni dibujo del PDF.
const ReporteFacade = require('../services/reporteFacade');

const reporteFacade = new ReporteFacade();

// GET /api/reportes/personas -> responde el archivo PDF del personal registrado.
// Siempre emite un PDF completo o un error en JSON: nunca un PDF incompleto.
async function reportePersonas(req, res, next) {
  try {
    const { buffer, nombreArchivo } = await reporteFacade.generarReporte('personas', req.token, req.cuenta.correo);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`);
    res.setHeader('Content-Length', buffer.length);
    return res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
}

module.exports = { reportePersonas };
