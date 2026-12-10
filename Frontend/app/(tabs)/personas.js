// Módulo de Personas (misma lógica que CategoryModule de StoreApp):
// listar, buscar, crear (modal), actualizar y borrado lógico.
import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../../src/provides/AuthContext';
import { crearCliente, mensajeDeError } from '../../src/provides/apiClient';
import { API_GESTION } from '../../src/config';
import { colores, espaciado, radios, tipografia } from '../../src/theme/tokens';
import { normalizarTexto } from '../../src/utils/texto';
import SearchBar from '../../components/common/SearchBar';
import ModalGenerico from '../../components/modals/ModalGenerico';

export default function Personas() {
  const { token } = useAuth();
  const [lista, setLista] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // Formulario del modal
  const [visible, setVisible] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [primerNombre, setPrimerNombre] = useState('');
  const [segundoNombre, setSegundoNombre] = useState('');
  const [primerApellido, setPrimerApellido] = useState('');
  const [segundoApellido, setSegundoApellido] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [ciudad, setCiudad] = useState('');

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const cliente = crearCliente(API_GESTION, token);
      const respuesta = await cliente.get('/api/usuarios');
      setLista(respuesta.data);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  function abrirCrear() {
    limpiarFormulario();
    setEditandoId(null);
    setVisible(true);
  }

  function abrirEditar(persona) {
    setEditandoId(persona.id);
    setPrimerNombre(persona.primerNombre || '');
    setSegundoNombre(persona.segundoNombre || '');
    setPrimerApellido(persona.primerApellido || '');
    setSegundoApellido(persona.segundoApellido || '');
    setFechaNacimiento(persona.fechaNacimiento || '');
    setCiudad(persona.ciudadDomicilio || '');
    setVisible(true);
  }

  function limpiarFormulario() {
    setPrimerNombre('');
    setSegundoNombre('');
    setPrimerApellido('');
    setSegundoApellido('');
    setFechaNacimiento('');
    setCiudad('');
  }

  async function guardar() {
    setError('');
    const datos = {
      primerNombre,
      segundoNombre,
      primerApellido,
      segundoApellido,
      fechaNacimiento,
      ciudadDomicilio: ciudad
    };
    try {
      const cliente = crearCliente(API_GESTION, token);
      if (editandoId) {
        await cliente.put(`/api/usuarios/${editandoId}`, datos);
      } else {
        await cliente.post('/api/usuarios', datos);
      }
      setVisible(false);
      limpiarFormulario();
      cargarDatos();
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  // Borrado lógico: la persona queda con estado 0, sigue en la lista como
  // inactiva y se suma al contador de personas inactivas del inicio.
  async function desactivar(id) {
    try {
      const cliente = crearCliente(API_GESTION, token);
      await cliente.delete(`/api/usuarios/${id}`);
      cargarDatos();
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  const buscado = normalizarTexto(busqueda);
  const filtradas = lista.filter(p => {
    if (!buscado) return true;
    // Se busca por nombre y ciudad sin distinguir mayusculas ni tildes.
    return (
      normalizarTexto(p.nombreCompleto).includes(buscado) ||
      normalizarTexto(p.ciudadDomicilio).includes(buscado)
    );
  });

  return (
    <View style={styles.pantalla}>
      <Text style={styles.titulo}>Personas</Text>
      <SearchBar value={busqueda} onChangeText={setBusqueda} placeholder="Buscar por nombre o ciudad..." />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={filtradas}
        keyExtractor={item => String(item.id)}
        ListEmptyComponent={
          cargando ? <Text style={styles.vacio}>Cargando...</Text> : <Text style={styles.vacio}>Sin personas registradas.</Text>
        }
        renderItem={({ item }) => {
          const activa = item.estado === 1;
          return (
            <View style={styles.card}>
              <View style={[styles.linea, !activa && styles.lineaInactiva]} />
              <View style={{ flex: 1 }}>
                <View style={styles.filaNombre}>
                  <Text style={[styles.nombre, !activa && styles.nombreInactiva]}>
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
                <Text style={styles.detalle}>
                  {item.ciudadDomicilio} · {item.edad} años · Nac. {item.fechaNacimiento}
                </Text>
                <View style={styles.acciones}>
                  <Pressable style={({ pressed }) => [styles.chip, pressed && styles.chipPresionado]} onPress={() => abrirEditar(item)}>
                    <Text style={[styles.textoChip, { color: colores.primario }]}>Editar</Text>
                  </Pressable>
                  {activa ? (
                    <Pressable
                      style={({ pressed }) => [styles.chip, { backgroundColor: colores.peligroSuave }, pressed && styles.chipPresionado]}
                      onPress={() => desactivar(item.id)}
                    >
                      <Text style={[styles.textoChip, { color: colores.peligro }]}>Desactivar</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            </View>
          );
        }}
      />

      <Pressable style={styles.botonFlotante} onPress={abrirCrear}>
        <Text style={styles.textoFlotante}>+</Text>
      </Pressable>

      <ModalGenerico
        visible={visible}
        titulo={editandoId ? 'Editar persona' : 'Nueva persona'}
        onClose={() => setVisible(false)}
        footer={
          <>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable style={({ pressed }) => [styles.botonGuardar, pressed && styles.presionado]} onPress={guardar}>
              <Text style={styles.textoBoton}>Guardar</Text>
            </Pressable>
          </>
        }
      >
        <Text style={styles.etiqueta}>Primer nombre</Text>
        <TextInput style={styles.input} value={primerNombre} onChangeText={setPrimerNombre} />
        <Text style={styles.etiqueta}>Segundo nombre</Text>
        <TextInput style={styles.input} value={segundoNombre} onChangeText={setSegundoNombre} />
        <Text style={styles.etiqueta}>Primer apellido</Text>
        <TextInput style={styles.input} value={primerApellido} onChangeText={setPrimerApellido} />
        <Text style={styles.etiqueta}>Segundo apellido</Text>
        <TextInput style={styles.input} value={segundoApellido} onChangeText={setSegundoApellido} />
        <Text style={styles.etiqueta}>Fecha de nacimiento (aaaa-mm-dd)</Text>
        <TextInput style={styles.input} value={fechaNacimiento} onChangeText={setFechaNacimiento} placeholder="1990-04-15" placeholderTextColor={colores.textoSuave} />
        <Text style={styles.etiqueta}>Ciudad de domicilio</Text>
        <TextInput style={styles.input} value={ciudad} onChangeText={setCiudad} />
      </ModalGenerico>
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
    marginBottom: 16
  },
  error: {
    color: colores.peligro,
    fontSize: 13,
    marginBottom: 8
  },
  vacio: {
    color: colores.textoSuave,
    fontSize: 14,
    marginTop: 10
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
    backgroundColor: colores.primario,
    borderRadius: 4,
    marginRight: 12
  },
  filaNombre: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  nombre: {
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
  botonFlotante: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colores.acento,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6
  },
  textoFlotante: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    marginTop: -2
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
  presionado: {
    opacity: 0.85
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15
  }
});
