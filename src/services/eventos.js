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

async function publicar(evento, datos) {
  for (const funcion of oyentes[evento] || []) {
    try {
      await funcion(datos);
    } catch (error) {
      // Un oyente que falla no detiene el flujo principal
      console.error(`[eventos] Oyente de ${evento} fallo: ${error.message}`);
    }
  }
}

module.exports = { suscribir, publicar };
