// Pestaña de Reporte: descarga el PDF del personal desde srv-reportes
// reenviando el JWT del usuario.
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../src/provides/AuthContext';
import { crearCliente, mensajeDeError } from '../../src/provides/apiClient';
import { API_REPORTES } from '../../src/config';
import { colores, espaciado, radios, tipografia } from '../../src/theme/tokens';
import { IconReporte } from '../../components/utls/icons';

export default function Reporte() {
  const { token } = useAuth();
  const [descargando, setDescargando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  async function descargar() {
    setDescargando(true);
    setError('');
    setMensaje('');
    try {
      const cliente = crearCliente(API_REPORTES, token);
      const respuesta = await cliente.get('/api/reportes/personas', { responseType: 'blob' });

      // En web (expo start --web) se descarga directamente:
      const url = window.URL.createObjectURL(new Blob([respuesta.data], { type: 'application/pdf' }));
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = 'reporte_personas.pdf';
      enlace.click();
      window.URL.revokeObjectURL(url);
      setMensaje('Reporte descargado correctamente.');
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setDescargando(false);
    }
  }

  return (
    <View style={styles.pantalla}>
      <Text style={styles.titulo}>Reporte PDF</Text>
      <Text style={styles.descripcion}>
        Genera el reporte con todas las personas activas: nombres, fechas de nacimiento, edades,
        ciudades, teléfonos y perfiles sociales. El documento se genera con la fecha y hora
        actuales y tu correo como solicitante.
      </Text>

      <View style={styles.tarjeta}>
        <IconReporte color={colores.primario} size={40} />
        <Text style={styles.tituloTarjeta}>Reporte de personas</Text>
        <Text style={styles.detalleTarjeta}>Formato PDF · Paginado · Generado en el servidor</Text>

        <Pressable
          style={({ pressed }) => [styles.boton, pressed && styles.presionado]}
          onPress={descargar}
          disabled={descargando}
        >
          {descargando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.textoBoton}>Descargar reporte</Text>
          )}
        </Pressable>

        {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colores.fondo,
    padding: espaciado.pantalla,
    paddingTop: 60
  },
  titulo: {
    ...tipografia.titulo,
    marginBottom: 10
  },
  descripcion: {
    ...tipografia.cuerpo,
    color: colores.textoSuave,
    lineHeight: 20,
    marginBottom: 24
  },
  tarjeta: {
    backgroundColor: colores.superficie,
    borderRadius: radios.card,
    borderWidth: 1,
    borderColor: colores.borde,
    padding: 24,
    alignItems: 'center'
  },
  tituloTarjeta: {
    fontSize: 17,
    fontWeight: '700',
    color: colores.texto,
    marginTop: 12
  },
  detalleTarjeta: {
    fontSize: 12,
    color: colores.textoSuave,
    marginTop: 4,
    marginBottom: 20
  },
  boton: {
    backgroundColor: colores.acento,
    borderRadius: radios.boton,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%'
  },
  presionado: {
    opacity: 0.85
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15
  },
  mensaje: {
    color: colores.exito,
    fontSize: 13,
    marginTop: 12
  },
  error: {
    color: colores.peligro,
    fontSize: 13,
    marginTop: 12,
    textAlign: 'center'
  }
});
