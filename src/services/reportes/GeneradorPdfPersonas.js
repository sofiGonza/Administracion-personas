// Generador del PDF "Reporte de personas" usando el paquete de npm pdfkit.
// Genera el documento EN MEMORIA y lo entrega como Buffer: nunca depende de
// archivos guardados en el servidor (numeral 9.3).
// Cuida: tildes y eñes (fuente estandar de PDFKit es WinAnsi y las soporta),
// paginacion con "Pagina X de Y", y textos sin cortes ni superposiciones.
const PDFDocument = require('pdfkit');

const MARGEN = 50;
const ANCHO_UTIL = 595 - MARGEN * 2; // pagina A4 (595pt) menos margenes

function fechaHoraTexto(fecha = new Date()) {
  const opciones = {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  };
  return fecha.toLocaleString('es-CO', opciones);
}

class GeneradorPdfPersonas {
  #datos = null;
  #correoCuenta = null;
  #fechaGeneracion = null;

  constructor() {
    this.doc = null;
    this.buffer = null;
    this.paginas = 0;
  }

  // Dibuja el encabezado de cada pagina; cuenta las paginas al cerrarse cada una
  #configurarDocumento() {
    const doc = new PDFDocument({ size: 'A4', margin: MARGEN, info: { Title: 'Reporte de personas' } });
    this.paginas = 0;
    doc.on('pageAdded', () => {
      this.paginas += 1;
      this.#dibujarEncabezadoPagina();
    });
    this.doc = doc;
    return doc;
  }

  #dibujarEncabezadoPagina() {
    const doc = this.doc;
    const y = doc.page.margins.top;
    doc
      .font('Helvetica-Bold')
      .fontSize(14)
      .fillColor('#1a1a1a')
      .text('Reporte de personas', MARGEN, y, { lineBreak: false });
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#555555')
      .text(`Generado: ${this.#fechaGeneracion}  ·  Solicitado por: ${this.#correoCuenta}`, MARGEN, y + 16, {
        lineBreak: false
      });
    // Linea separadora
    doc.moveTo(MARGEN, y + 34).lineTo(595 - MARGEN, y + 34).strokeColor('#cccccc').lineWidth(0.7).stroke();
    doc.y = y + 44;
    doc.x = MARGEN;
  }

  #prepararPrimerPagina() {
    // pageAdded no se dispara para la primera pagina: se dibuja su encabezado aqui
    this.paginas = 1;
    this.#dibujarEncabezadoPagina();
  }

  #pieDePagina() {
    // Se numeran al final del contenido, cuando ya se sabe el total de paginas
    const rango = this.doc.bufferedPageRange();
    for (let i = rango.start; i < rango.start + rango.count; i++) {
      this.doc.switchToPage(i);
      this.doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor('#666666')
        .text(`Página ${i + 1} de ${rango.count}`, MARGEN, 800, { lineBreak: false, width: ANCHO_UTIL, align: 'center' });
    }
  }

  // Formatea aaaa-mm-dd legible: 15/04/1990
  #fechaLegible(valor) {
    if (!valor) return 'Sin registro';
    const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(valor));
    return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : String(valor);
  }

  #personasAGenerar() {
    if (this.#datos.personas.length === 0) {
      this.doc
        .font('Helvetica')
        .fontSize(11)
        .fillColor('#333333')
        .text('No hay personas registradas actualmente.', MARGEN, this.doc.y + 10, { width: ANCHO_UTIL });
      return;
    }

    for (const persona of this.#datos.personas) {
      this.#asegurarEspacio(120);
      this.#dibujarPersona(persona);
    }
  }

  #asegurarEspacio(alturaNecesaria) {
    const limite = this.doc.page.height - this.doc.page.margins.bottom;
    if (this.doc.y + alturaNecesaria > limite) {
      this.doc.addPage();
    }
  }

  #dibujarPersona(persona) {
    const doc = this.doc;

    // Nombre completo
    doc
      .font('Helvetica-Bold')
      .fontSize(11)
      .fillColor('#0f3d5c')
      .text(`${persona.nombreCompleto || 'Sin nombre'} (ID ${persona.id})`, MARGEN, doc.y + 6, {
        width: ANCHO_UTIL,
        lineBreak: true
      });

    doc
      .font('Helvetica')
      .fontSize(9.5)
      .fillColor('#333333')
      .text(
        `Nacimiento: ${this.#fechaLegible(persona.fechaNacimiento)}   ·   Edad: ${
          persona.edad ?? 'Sin registro'
        } años   ·   Ciudad: ${persona.ciudadDomicilio || 'Sin registro'}`,
        MARGEN,
        doc.y + 2,
        { width: ANCHO_UTIL }
      );

    // Telefonos
    doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#333333')
      .text('Telefonos:', MARGEN, doc.y + 4, { continued: false, width: ANCHO_UTIL });

    const telefonos = Array.isArray(persona.telefonos) ? persona.telefonos : [];
    if (telefonos.length === 0) {
      doc.font('Helvetica').fontSize(9.5).fillColor('#555555')
        .text('   Sin registros', MARGEN, doc.y, { width: ANCHO_UTIL });
    } else {
      for (const telefono of telefonos) {
        this.#asegurarEspacio(30);
        const estado = Number(telefono.activo) === 1 ? 'Activo' : 'Inactivo';
        doc
          .font('Helvetica')
          .fontSize(9.5)
          .fillColor('#555555')
          .text(`   • ${telefono.numeroTelefono || 'Sin numero'} — ${telefono.tipoTelefono || 'Sin tipo'} — ${estado}`, MARGEN, doc.y, {
            width: ANCHO_UTIL
          });
      }
    }

    // Perfiles sociales
    doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#333333')
      .text('Perfiles sociales:', MARGEN, doc.y + 4, { width: ANCHO_UTIL });

    const perfiles = Array.isArray(persona.perfilesSociales) ? persona.perfilesSociales : [];
    if (perfiles.length === 0) {
      doc.font('Helvetica').fontSize(9.5).fillColor('#555555')
        .text('   Sin registros', MARGEN, doc.y, { width: ANCHO_UTIL });
    } else {
      for (const perfil of perfiles) {
        this.#asegurarEspacio(40);
        doc
          .font('Helvetica')
          .fontSize(9.5)
          .fillColor('#555555')
          .text(`   • ${perfil.nombreRed || 'Red'}: `, MARGEN, doc.y, { continued: true });
        doc
          .font('Helvetica')
          .fontSize(9.5)
          .fillColor('#2a6f97')
          .text(perfil.urlPerfil || 'Sin direccion', { width: ANCHO_UTIL, lineBreak: true });
      }
    }

    // Separador entre personas
    this.#asegurarEspacio(20);
    doc.moveTo(MARGEN, doc.y + 8).lineTo(595 - MARGEN, doc.y + 8).strokeColor('#dddddd').lineWidth(0.5).stroke();
    doc.y += 14;
    doc.x = MARGEN;
  }

  // Genera el PDF a partir de los datos consolidados que entrego srv-gestion.
  // Devuelve una Promesa con el Buffer del documento.
  generar(datos, correoCuenta) {
    this.#datos = datos;
    this.#correoCuenta = correoCuenta;
    this.#fechaGeneracion = fechaHoraTexto();

    return new Promise((resolver, rechazar) => {
      try {
        const doc = this.#configurarDocumento();
        const partes = [];

        doc.on('data', parte => partes.push(parte));
        doc.on('error', error => rechazar(error));
        doc.on('end', () => resolver(Buffer.concat(partes)));

        this.#prepararPrimerPagina();

        // Resumen
        const total = Array.isArray(datos.personas) ? datos.personas.length : 0;
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#333333')
          .text(`Total de personas activas: ${total}`, MARGEN, doc.y, { width: ANCHO_UTIL });

        this.#personasAGenerar();

        // Numeracion de paginas: todo el contenido ya existe, se puede recorrer
        this.#pieDePagina();

        doc.end();
      } catch (error) {
        rechazar(error);
      }
    });
  }
}

module.exports = GeneradorPdfPersonas;
