// Middleware "fabrica": recibe una funcion validadora y devuelve un middleware que
// la aplica sobre req.body. Si hay errores responde 400 con el detalle de cada campo.
function validarCon(funcionValidadora) {
  return (req, res, next) => {
    const errores = funcionValidadora(req.body || {});

    if (errores.length > 0) {
      return res.status(400).json({ error: 'Datos invalidos', detalles: errores });
    }

    next();
  };
}

module.exports = { validarCon };
