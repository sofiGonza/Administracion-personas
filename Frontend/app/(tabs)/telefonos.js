// Módulo de Teléfonos: listar por persona, crear, actualizar y eliminar.
// Misma lógica de StoreApp (axios + modal + flatlist) con tokens propios.
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../../src/provides/AuthContext';
import { crearCliente, mensajeDeError } from '../../src/provides/apiClient';
import { API_GESTION } from '../../src/config';
import { colores, espaciado, radios, tipografia } from '../../src/theme/tokens';
import { normalizarTexto } from '../../src/utils/texto';
import SearchBar from '../../components/common/SearchBar';
import PersonaSelector from '../../components/common/PersonaSelector';
import ModalGenerico from '../../components/modals/ModalGenerico';

const TIPOS = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

export default function Telefonos() {
  const { token } = useAuth();
  const [lista, setLista] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const [visible, setVisible] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [numero, setNumero] = useState('');
  const [tipo, setTipo] = useState('Celular');
  const [personaId, setPersonaId] = useState('');
  const [personaTexto, setPersonaTexto] = useState('');
  const [activo, setActivo] = useState(true);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const cliente = crearCliente(API_GESTION, token);
      // Los telefonos solo traen personaId; se cargan las personas para mostrar
      // el nombre y para el autocompletado del formulario.
      const [telefonos, usuarios] = await Promise.all([
        cliente.get('/api/telefonos'),
        cliente.get('/api/usuarios')
      ]);
      setLista(telefonos.data);
      setPersonas(usuarios.data);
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
    setError('');
    setEditandoId(null);
    setNumero('');
    setTipo('Celular');
    setPersonaId('');
    setPersonaTexto('');
    setActivo(true);
    setVisible(true);
  }

  // El numero solo admite digitos y un '+' al inicio: se descartan letras,
  // espacios y cualquier otro caracter especial mientras se escribe o se pega.
  function cambiarNumero(valor) {
    const texto = String(valor || '');
    const iniciaConMas = texto.trimStart().startsWith('+');
    const soloDigitos = texto.replace(/\D/g, '');
    setNumero((iniciaConMas ? '+' : '') + soloDigitos);
  }

  function abrirEditar(tel) {
    setError('');
    setEditandoId(tel.id);
    setNumero(tel.numeroTelefono);
    setTipo(tel.tipoTelefono);
    setPersonaId(String(tel.personaId));
    setPersonaTexto(nombreDePersona(tel.personaId));
    setActivo(tel.activo === 1);
    setVisible(true);
  }

  function nombreDePersona(id) {
    const persona = personas.find(p => String(p.id) === String(id));
    return persona ? persona.nombreCompleto : `Persona ${id}`;
  }

  async function guardar() {
    setError('');
    if (!personaId) {
      setError('Selecciona una persona de las sugerencias');
      return;
    }
    try {
      const cliente = crearCliente(API_GESTION, token);
      const datos = { numeroTelefono: numero, tipoTelefono: tipo, personaId: Number(personaId), activo: activo ? 1 : 0 };
      if (editandoId) {
        await cliente.put(`/api/telefonos/${editandoId}`, datos);
      } else {
        await cliente.post('/api/telefonos', datos);
      }
      setVisible(false);
      cargarDatos();
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  async function eliminar(id) {
    try {
      const cliente = crearCliente(API_GESTION, token);
      await cliente.delete(`/api/telefonos/${id}`);
      cargarDatos();
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  const filtradas = lista.filter(tel => {
    const buscado = normalizarTexto(busqueda);
    if (!buscado) return true;
    return (
      normalizarTexto(tel.numeroTelefono).includes(buscado) ||
      normalizarTexto(tel.tipoTelefono).includes(buscado) ||
      normalizarTexto(nombreDePersona(tel.personaId)).includes(buscado)
    );
  });

  return (
    <View style={styles.pantalla}>
      <Text style={styles.titulo}>Teléfonos</Text>
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por número, tipo o persona..."
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={filtradas}
        keyExtractor={item => String(item.id)}
        ListEmptyComponent={
          cargando ? <Text style={styles.vacio}>Cargando...</Text> : <Text style={styles.vacio}>Sin teléfonos registrados.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={[styles.linea, { backgroundColor: item.activo === 1 ? colores.exito : colores.textoSuave }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.numero}>{item.numeroTelefono}</Text>
              <Text style={styles.detalle}>
                {item.tipoTelefono} · {nombreDePersona(item.personaId)} · {item.activo === 1 ? 'Activo' : 'Inactivo'}
              </Text>
              <View style={styles.acciones}>
                <Pressable style={({ pressed }) => [styles.chip, pressed && styles.chipPresionado]} onPress={() => abrirEditar(item)}>
                  <Text style={[styles.textoChip, { color: colores.primario }]}>Editar</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.chip, { backgroundColor: colores.peligroSuave }, pressed && styles.chipPresionado]}
                  onPress={() => eliminar(item.id)}
                >
                  <Text style={[styles.textoChip, { color: colores.peligro }]}>Eliminar</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />

      <Pressable style={styles.botonFlotante} onPress={abrirCrear}>
        <Text style={styles.textoFlotante}>+</Text>
      </Pressable>

      <ModalGenerico
        visible={visible}
        titulo={editandoId ? 'Editar teléfono' : 'Nuevo teléfono'}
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
        <Text style={styles.etiqueta}>Número (7-15 dígitos, admite +)</Text>
        <TextInput style={styles.input} value={numero} onChangeText={cambiarNumero} placeholder="+573001112233" placeholderTextColor={colores.textoSuave} keyboardType="phone-pad" />

        <Text style={styles.etiqueta}>Tipo</Text>
        <View style={styles.filaTipos}>
          {TIPOS.map(t => (
            <Pressable
              key={t}
              style={[styles.chipTipo, tipo === t && styles.chipTipoActivo]}
              onPress={() => setTipo(t)}
            >
              <Text style={[styles.textoChipTipo, tipo === t && styles.textoChipTipoActivo]}>{t}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.etiqueta}>Persona</Text>
        <PersonaSelector
          personas={personas}
          value={personaId}
          texto={personaTexto}
          placeholder="Escribe el nombre de la persona..."
          onChangeText={valor => {
            setPersonaTexto(valor);
            if (personaId) setPersonaId('');
          }}
          onSeleccionar={persona => {
            setPersonaId(String(persona.id));
            setPersonaTexto(persona.nombreCompleto || '');
            setError('');
          }}
        />

        <Pressable style={styles.filaActivo} onPress={() => setActivo(!activo)}>
          <View style={[styles.switch, activo && styles.switchActivo]} />
          <Text style={styles.textoActivo}>{activo ? 'Activo' : 'Inactivo'}</Text>
        </Pressable>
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
    borderRadius: 4,
    marginRight: 12
  },
  numero: {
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
  filaTipos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8
  },
  chipTipo: {
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.chip,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: colores.superficie
  },
  chipTipoActivo: {
    backgroundColor: colores.primario,
    borderColor: colores.primario
  },
  textoChipTipo: {
    fontSize: 13,
    color: colores.texto,
    fontWeight: '600'
  },
  textoChipTipoActivo: {
    color: '#FFFFFF'
  },
  filaActivo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14
  },
  switch: {
    width: 44,
    height: 26,
    borderRadius: 13,
    backgroundColor: colores.borde
  },
  switchActivo: {
    backgroundColor: colores.exito
  },
  textoActivo: {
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
