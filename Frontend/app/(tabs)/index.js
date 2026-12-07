// Pantalla de inicio: saluda a la cuenta, resumen del personal y botón
// para descargar el reporte PDF. Incluye el botón de cerrar sesión.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../src/provides/AuthContext';
import { crearCliente, mensajeDeError } from '../../src/provides/apiClient';
import { API_GESTION, API_REPORTES } from '../../src/config';
import { colores, espaciado, radios, tipografia } from '../../src/theme/tokens';
import { IconSalir } from '../../components/utls/icons';

export default function Inicio() {
  const { isSession, token, cerrarSesion } = useAuth();
  const [personas, setPersonas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [descargando, setDescargando] = useState(false);

  const cargarDatos = useCallback(async () => {
    setError('');
    setCargando(true);
    try {
      const cliente = crearCliente(API_GESTION, token);
      const respuesta = await cliente.get('/api/usuarios');
      setPersonas(respuesta.data);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  async function descargarReporte() {
    setDescargando(true);
    setError('');
    try {
      const cliente = crearCliente(API_REPORTES, token);
      const respuesta = await cliente.get('/api/reportes/personas', { responseType: 'blob' });
      // En web se descarga directamente; en móvil se guardaría con expo-file-system
      const url = window.URL.createObjectURL(new Blob([respuesta.data], { type: 'application/pdf' }));
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = 'reporte_personas.pdf';
      enlace.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setDescargando(false);
    }
  }

  const activas = personas.filter(p => p.estado === 1).length;

  return (
    <View style={styles.pantalla}>
      <View style={styles.cabecera}>
        <View>
          <Text style={styles.saludo}>Hola, {isSession?.nombre || 'usuario'}</Text>
          <Text style={styles.fecha}>{new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
        </View>
        <Pressable onPress={cerrarSesion} hitSlop={10}>
          <IconSalir color={colores.textoSuave} />
        </Pressable>
      </View>

      {/* Tarjetas resumen */}
      <View style={styles.filaResumen}>
        <View style={[styles.cardResumen, { backgroundColor: colores.primarioSuave }]}>
          <Text style={styles.numeroResumen}>{activas}</Text>
          <Text style={styles.etiquetaResumen}>Personas activas</Text>
        </View>
        <View style={[styles.cardResumen, { backgroundColor: colores.acentoSuave }]}>
          <Text style={styles.numeroResumen}>{personas.length - activas}</Text>
          <Text style={styles.etiquetaResumen}>Personas inactivas</Text>
        </View>
      </View>

      {/* Descarga del reporte */}
      <Pressable
        style={({ pressed }) => [styles.botonReporte, pressed && styles.presionado]}
        onPress={descargarReporte}
        disabled={descargando}
      >
        {descargando ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.textoReporte}>Descargar reporte PDF</Text>
        )}
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Listado compacto */}
      <Text style={styles.tituloSeccion}>Últimas personas registradas</Text>
      {cargando ? (
        <ActivityIndicator style={{ marginTop: 20 }} color={colores.primario} />
      ) : (
        <FlatList
          data={personas.slice(0, 5)}
          keyExtractor={item => String(item.id)}
          ListEmptyComponent={<Text style={styles.vacio}>Sin personas registradas aún.</Text>}
          renderItem={({ item }) => {
            const activa = item.estado === 1;
            return (
              <View style={styles.cardPersona}>
                <View style={[styles.lineaDecorativa, !activa && styles.lineaInactiva]} />
                <View style={{ flex: 1 }}>
                  <View style={styles.filaNombre}>
                    <Text style={[styles.nombrePersona, !activa && styles.nombreInactiva]}>
                      {item.nombreCompleto}
                    </Text>
                    <View style={[styles.insignia, activa ? styles.insigniaActiva : styles.insigniaInactiva]}>
                      <Text
                        style={[
                          styles.textoInsignia,
                          activa ? styles.textoInsigniaActiva : styles.textoInsigniaInactiva
                        ]}
                      >
                        {activa ? 'Activa' : 'Inactiva'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.detallePersona}>
                    {item.ciudadDomicilio} · {item.edad} años
                  </Text>
                </View>
              </View>
            );
          }}
        />
      )}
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
  cabecera: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  saludo: {
    ...tipografia.titulo,
    fontSize: 22
  },
  fecha: {
    ...tipografia.subtitulo,
    fontSize: 13,
    textTransform: 'capitalize'
  },
  filaResumen: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16
  },
  cardResumen: {
    flex: 1,
    borderRadius: radios.card,
    padding: 16
  },
  numeroResumen: {
    fontSize: 28,
    fontWeight: '800',
    color: colores.primario
  },
  etiquetaResumen: {
    fontSize: 12,
    color: colores.textoSuave,
    fontWeight: '600',
    marginTop: 2
  },
  botonReporte: {
    backgroundColor: colores.acento,
    borderRadius: radios.boton,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18
  },
  presionado: {
    opacity: 0.85
  },
  textoReporte: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15
  },
  error: {
    color: colores.peligro,
    fontSize: 13,
    marginBottom: 10
  },
  tituloSeccion: {
    ...tipografia.etiqueta,
    marginBottom: 10
  },
  vacio: {
    color: colores.textoSuave,
    fontSize: 14,
    marginTop: 10
  },
  cardPersona: {
    flexDirection: 'row',
    backgroundColor: colores.superficie,
    borderRadius: radios.card,
    padding: espaciado.card,
    marginBottom: espaciado.entreCards,
    borderWidth: 1,
    borderColor: colores.borde
  },
  lineaDecorativa: {
    width: 4,
    alignSelf: 'stretch',
    backgroundColor: colores.acento,
    borderRadius: 4,
    marginRight: 12
  },
  filaNombre: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  nombrePersona: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colores.texto
  },
  nombreInactiva: {
    color: colores.textoSuave,
    fontWeight: '600'
  },
  lineaInactiva: {
    backgroundColor: colores.textoSuave
  },
  insignia: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: radios.chip
  },
  insigniaActiva: {
    backgroundColor: colores.exitoSuave
  },
  insigniaInactiva: {
    backgroundColor: colores.peligroSuave
  },
  textoInsignia: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase'
  },
  textoInsigniaActiva: {
    color: colores.exito
  },
  textoInsigniaInactiva: {
    color: colores.peligro
  },
  detallePersona: {
    fontSize: 12,
    color: colores.textoSuave,
    marginTop: 2
  }
});
