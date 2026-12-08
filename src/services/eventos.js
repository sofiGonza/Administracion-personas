// ============================================================
// PATRON OBSERVER: un evento "cuenta registrada" dispara el envio del
// correo de verificacion. El emisor (registro) no conoce el detalle del
// envio: solo publica el evento. Permite agregar oyentes (logs, métricas)
// sin tocar el flujo de registro.
// ============================================================
const oyentes = {
  cuentaRegistrada: [],
  verificacionEnviada: [],
  verificacionFallida: []
};

function suscribir(evento, funcion) {
  if (oyentes[evento]) {
    oyentes[evento].push(funcion);
  }
}

// Devuelve los errores de los oyentes para que el emisor pueda informar el
// resultado real (por ejemplo, si el correo de verificacion no se pudo enviar)
// sin que un fallo detenga el flujo principal.
async function publicar(evento, datos) {
  const errores = [];
  for (const funcion of oyentes[evento] || []) {
    try {
      await funcion(datos);
    } catch (error) {
      errores.push(error);
      console.error(`[eventos] Oyente de ${evento} fallo: ${error.message}`);
    }
  }
  return errores;
}

module.exports = { suscribir, publicar };
