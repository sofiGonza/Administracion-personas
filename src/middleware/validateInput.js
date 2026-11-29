// Middleware "fabrica": recibe una funcion validadora (de utils/validators.js)
// y devuelve un middleware de Express que la aplica sobre req.body.
// Si hay errores, responde 400 de inmediato con el detalle de cada campo.
function validarCon(funcionValidadora) {
  return (req, res, next) => {
    const errores = funcionValidadora(req.body || {});

    if (errores.length > 0) {
      return res.status(400).json({ error: 'Datos invalidos', detalles: errores });
    }

    next();
  };
}

// Middleware que valida los identificadores de la URL (req.params.id, etc.)
function validarIdParams(nombres = ['id']) {
  return (req, res, next) => {
    const errores = [];
    for (const nombre of nombres) {
      const valor = req.params[nombre];
      if (valor === undefined || !/^\d+$/.test(String(valor).trim()) || Number(valor) < 1) {
        errores.push(`El parametro ${nombre} debe ser un entero positivo`);
      }
    }
    if (errores.length > 0) {
      return res.status(400).json({ error: 'Parametros invalidos', detalles: errores });
    }
    next();
  };
}

module.exports = { validarCon, validarIdParams };
