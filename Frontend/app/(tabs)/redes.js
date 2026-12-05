// Módulo de Redes sociales y Perfiles sociales en una pantalla:
// lista el catálogo de redes (arriba) y los perfiles (abajo), con CRUD
// y las reglas de 409 (perfil duplicado / red con perfiles asociados).
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../../src/provides/AuthContext';
import { crearCliente, mensajeDeError } from '../../src/provides/apiClient';
import { API_GESTION } from '../../src/config';
import { colores, espaciado, radios, tipografia } from '../../src/theme/tokens';
import ModalGenerico from '../../components/modals/ModalGenerico';

export default function Redes() {
  const { token } = useAuth();
  const [redes, setRedes] = useState([]);
  const [perfiles, setPerfiles] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // Modal de red social
  const [modalRed, setModalRed] = useState(false);
  const [editandoRedId, setEditandoRedId] = useState(null);
  const [nombreRed, setNombreRed] = useState('');
  const [urlRed, setUrlRed] = useState('');

  // Modal de perfil social
  const [modalPerfil, setModalPerfil] = useState(false);
  const [redPerfil, setRedPerfil] = useState(null); // red seleccionada
  const [personaIdPerfil, setPersonaIdPerfil] = useState('');
  const [urlPerfil, setUrlPerfil] = useState('');

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const cliente = crearCliente(API_GESTION, token);
      const [r1, r2] = await Promise.all([cliente.get('/api/redes-sociales'), cliente.get('/api/perfiles-sociales')]);
      setRedes(r1.data);
      setPerfiles(r2.data);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // --- Redes ---
  async function guardarRed() {
    setError('');
    try {
      const cliente = crearCliente(API_GESTION, token);
      if (editandoRedId) {
        await cliente.put(`/api/redes-sociales/${editandoRedId}`, { nombre: nombreRed, url: urlRed });
      } else {
        await cliente.post('/api/redes-sociales', { nombre: nombreRed, url: urlRed });
      }
      setModalRed(false);
      cargarDatos();
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  async function eliminarRed(id) {
    setError('');
    try {
      const cliente = crearCliente(API_GESTION, token);
      await cliente.delete(`/api/redes-sociales/${id}`);
      cargarDatos();
    } catch (err) {
      // 409 si tiene perfiles asociados: el backend responde con el mensaje claro
      setError(mensajeDeError(err));
    }
  }

  // --- Perfiles ---
  async function guardarPerfil() {
    setError('');
    try {
      const cliente = crearCliente(API_GESTION, token);
      await cliente.post('/api/perfiles-sociales', {
        redSocialId: redPerfil.id,
        personaId: Number(personaIdPerfil),
        urlPerfil
      });
      setModalPerfil(false);
      setPersonaIdPerfil('');
      setUrlPerfil('');
      cargarDatos();
    } catch (err) {
      // 409 si la persona ya tiene perfil en esa red
      setError(mensajeDeError(err));
    }
  }

  async function eliminarPerfil(redSocialId, personaId) {
    setError('');
    try {
      const cliente = crearCliente(API_GESTION, token);
      await cliente.delete(`/api/perfiles-sociales/${redSocialId}/${personaId}`);
      cargarDatos();
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  return (
    <ScrollView style={styles.pantalla} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.titulo}>Redes sociales</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Catálogo de redes */}
      {redes.map(red => (
        <View key={String(red.id)} style={styles.card}>
          <View style={[styles.linea, { backgroundColor: colores.acento }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.nombre}>{red.nombre}</Text>
            <Text style={styles.detalle} numberOfLines={1}>{red.url}</Text>
            <View style={styles.acciones}>
              <Pressable
                style={({ pressed }) => [styles.chip, pressed && styles.chipPresionado]}
                onPress={() => {
                  setRedPerfil(red);
                  setModalPerfil(true);
                }}
              >
                <Text style={[styles.textoChip, { color: colores.primario }]}>+ Perfil</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.chip, { backgroundColor: colores.peligroSuave }, pressed && styles.chipPresionado]}
                onPress={() => eliminarRed(red.id)}
              >
                <Text style={[styles.textoChip, { color: colores.peligro }]}>Eliminar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ))}

      <Pressable
        style={({ pressed }) => [styles.botonSecundario, pressed && styles.presionado]}
        onPress={() => {
          setEditandoRedId(null);
          setNombreRed('');
          setUrlRed('');
          setModalRed(true);
        }}
      >
        <Text style={styles.textoBotonSecundario}>+ Nueva red social</Text>
      </Pressable>

      {/* Perfiles sociales */}
      <Text style={[styles.titulo, { marginTop: 24, fontSize: 18 }]}>Perfiles sociales</Text>
      {perfiles.map(p => (
        <View key={`${p.redSocialId}-${p.personaId}`} style={styles.card}>
          <View style={[styles.linea, { backgroundColor: colores.primario }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.nombre}>{p.nombreRed || `Red ${p.redSocialId}`} — Persona {p.personaId}</Text>
            <Text style={styles.detalle} numberOfLines={1}>{p.urlPerfil}</Text>
            <View style={styles.acciones}>
              <Pressable
                style={({ pressed }) => [styles.chip, { backgroundColor: colores.peligroSuave }, pressed && styles.chipPresionado]}
                onPress={() => eliminarPerfil(p.redSocialId, p.personaId)}
              >
                <Text style={[styles.textoChip, { color: colores.peligro }]}>Eliminar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ))}

      {/* Modal red social */}
      <ModalGenerico visible={modalRed} titulo={editandoRedId ? 'Editar red' : 'Nueva red social'} onClose={() => setModalRed(false)}>
        <Text style={styles.etiqueta}>Nombre</Text>
        <TextInput style={styles.input} value={nombreRed} onChangeText={setNombreRed} />
        <Text style={styles.etiqueta}>URL del sitio</Text>
        <TextInput style={styles.input} value={urlRed} onChangeText={setUrlRed} placeholder="https://..." placeholderTextColor={colores.textoSuave} autoCapitalize="none" />
        <Pressable style={({ pressed }) => [styles.botonGuardar, pressed && styles.presionado]} onPress={guardarRed}>
          <Text style={styles.textoBoton}>Guardar</Text>
        </Pressable>
      </ModalGenerico>

      {/* Modal perfil social */}
      <ModalGenerico visible={modalPerfil} titulo={`Nuevo perfil en ${redPerfil?.nombre || ''}`} onClose={() => setModalPerfil(false)}>
        <Text style={styles.etiqueta}>ID de la persona</Text>
        <TextInput style={styles.input} value={personaIdPerfil} onChangeText={setPersonaIdPerfil} keyboardType="number-pad" />
        <Text style={styles.etiqueta}>URL del perfil</Text>
        <TextInput style={styles.input} value={urlPerfil} onChangeText={setUrlPerfil} placeholder="https://..." placeholderTextColor={colores.textoSuave} autoCapitalize="none" />
        <Pressable style={({ pressed }) => [styles.botonGuardar, pressed && styles.presionado]} onPress={guardarPerfil}>
          <Text style={styles.textoBoton}>Guardar</Text>
        </Pressable>
      </ModalGenerico>
    </ScrollView>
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
    marginBottom: 16
  },
  error: {
    color: colores.peligro,
    fontSize: 13,
    marginBottom: 8
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colores.superficie,
    borderRadius: radios.card,
    padding: espaciado.card,
    marginBottom: espaciado.entreCards,
    borderWidth: 1,
    borderColor: colores.borde
  },
  linea: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 4,
    marginRight: 12
  },
  nombre: {
    fontSize: 15,
    fontWeight: '700',
    color: colores.texto
  },
  detalle: {
    fontSize: 12,
    color: colores.textoSuave,
    marginTop: 2
  },
  acciones: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10
  },
  chip: {
    backgroundColor: colores.primarioSuave,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radios.chip
  },
  chipPresionado: {
    opacity: 0.7,
    transform: [{ scale: 0.97 }]
  },
  textoChip: {
    fontSize: 12,
    fontWeight: '700'
  },
  botonSecundario: {
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.primario,
    borderRadius: radios.boton,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center'
  },
  presionado: {
    opacity: 0.8
  },
  textoBotonSecundario: {
    color: colores.primario,
    fontWeight: '700',
    fontSize: 14
  },
  etiqueta: {
    ...tipografia.etiqueta,
    marginTop: 8,
    marginBottom: 4
  },
  input: {
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.input,
    height: 46,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colores.texto
  },
  botonGuardar: {
    backgroundColor: colores.primario,
    borderRadius: radios.boton,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15
  }
});
