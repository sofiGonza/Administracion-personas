// Módulo de Redes sociales y Perfiles sociales en una pantalla:
// lista el catálogo de redes (arriba) y los perfiles (abajo), con CRUD
// y las reglas de 409 (perfil duplicado / red con perfiles asociados).
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../../src/provides/AuthContext';
import { crearCliente, mensajeDeError } from '../../src/provides/apiClient';
import { API_GESTION } from '../../src/config';
import { colores, espaciado, radios, tipografia } from '../../src/theme/tokens';
import { normalizarTexto } from '../../src/utils/texto';
import SearchBar from '../../components/common/SearchBar';
import PersonaSelector from '../../components/common/PersonaSelector';
import ModalGenerico from '../../components/modals/ModalGenerico';

// Dominios equivalentes de cada red: permiten aceptar enlaces cortos o
// subdominios (por ejemplo m.facebook.com o fb.com) sin rechazar enlaces validos.
const DOMINIOS_RED = {
  facebook: ['facebook.com', 'fb.com'],
  instagram: ['instagram.com', 'instagr.am'],
  x: ['x.com', 'twitter.com'],
  twitter: ['twitter.com', 'x.com'],
  linkedin: ['linkedin.com', 'lnkd.in'],
  tiktok: ['tiktok.com'],
  youtube: ['youtube.com', 'youtu.be'],
  github: ['github.com'],
  whatsapp: ['whatsapp.com', 'wa.me'],
  telegram: ['telegram.org', 't.me', 'telegram.me'],
  snapchat: ['snapchat.com'],
  pinterest: ['pinterest.com', 'pin.it'],
  threads: ['threads.net'],
  twitch: ['twitch.tv'],
  discord: ['discord.com', 'discord.gg'],
  reddit: ['reddit.com', 'redd.it']
};

const URL_BASE_RED = {
  facebook: 'https://facebook.com',
  instagram: 'https://instagram.com',
  x: 'https://x.com',
  twitter: 'https://twitter.com',
  linkedin: 'https://linkedin.com',
  tiktok: 'https://tiktok.com',
  youtube: 'https://youtube.com',
  github: 'https://github.com',
  whatsapp: 'https://wa.me',
  telegram: 'https://t.me',
  snapchat: 'https://snapchat.com',
  pinterest: 'https://pinterest.com',
  threads: 'https://threads.net',
  twitch: 'https://twitch.tv',
  discord: 'https://discord.com',
  reddit: 'https://reddit.com'
};

function dominioDe(url) {
  // Se evita new URL para que funcione igual en React Native y en web.
  const coincidencia = String(url || '').trim().match(/^https?:\/\/([^/?#]+)/i);
  if (!coincidencia) return '';
  return coincidencia[1]
    .toLowerCase()
    .replace(/:\d+$/, '')
    .replace(/^(www|m|mobile|web)\./, '');
}

function mismoDominio(uno, otro) {
  if (!uno || !otro) return false;
  if (uno === otro || uno.endsWith(`.${otro}`) || otro.endsWith(`.${uno}`)) return true;
  return Object.values(DOMINIOS_RED).some(grupo => grupo.includes(uno) && grupo.includes(otro));
}

// Devuelve un mensaje de error si la URL no pertenece a la red indicada.
function validarUrlDeRed(url, red) {
  const dominioPerfil = dominioDe(url);
  if (!dominioPerfil) {
    return 'La URL no es válida. Debe empezar por http:// o https://';
  }

  const dominioRed = dominioDe(red?.url);
  if (!dominioRed) return '';

  const nombreRed = normalizarTexto(red?.nombre);
  const dominiosEsperados = DOMINIOS_RED[nombreRed];
  const permitido = dominiosEsperados
    ? dominiosEsperados.some(dominio => mismoDominio(dominioPerfil, dominio))
    : mismoDominio(dominioPerfil, dominioRed);

  if (!permitido) {
    return `La URL debe pertenecer a ${red.nombre} (${dominioRed}). No se aceptan enlaces de otra red.`;
  }
  return '';
}

function validarNombreYUrlRed(nombre, url) {
  if (!nombre.trim()) return 'Escribe el nombre de la red social';
  const dominio = dominioDe(url);
  if (!dominio) return 'La URL de la red no es válida. Debe empezar por http:// o https://';

  const dominiosEsperados = DOMINIOS_RED[normalizarTexto(nombre)];
  if (dominiosEsperados && !dominiosEsperados.some(esperado => mismoDominio(dominio, esperado))) {
    return `La URL no corresponde a ${nombre}. Debe ser de ${dominiosEsperados[0]}.`;
  }
  return '';
}

export default function Redes() {
  const { token } = useAuth();
  const [redes, setRedes] = useState([]);
  const [perfiles, setPerfiles] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [busqueda, setBusqueda] = useState('');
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
  const [personaTextoPerfil, setPersonaTextoPerfil] = useState('');
  const [urlPerfil, setUrlPerfil] = useState('');

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const cliente = crearCliente(API_GESTION, token);
      // Los perfiles solo traen personaId; se cargan las personas para mostrar
      // el nombre y para el autocompletado.
      const [r1, r2, r3] = await Promise.all([
        cliente.get('/api/redes-sociales'),
        cliente.get('/api/perfiles-sociales'),
        cliente.get('/api/usuarios')
      ]);
      setRedes(r1.data);
      setPerfiles(r2.data);
      setPersonas(r3.data);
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
  function nombreDePersona(id) {
    const persona = personas.find(p => String(p.id) === String(id));
    return persona ? persona.nombreCompleto : `Persona ${id}`;
  }

  function cambiarNombreRed(valor) {
    setNombreRed(valor);
    // Al crear una red conocida se propone su URL base; el usuario puede editarla.
    if (!editandoRedId) {
      const base = URL_BASE_RED[normalizarTexto(valor)];
      if (base && !urlRed) setUrlRed(base);
    }
  }

  function abrirPerfil(red) {
    setError('');
    setRedPerfil(red);
    setPersonaIdPerfil('');
    setPersonaTextoPerfil('');
    // La URL se precarga con la base de la red seleccionada.
    setUrlPerfil(red.url || '');
    setModalPerfil(true);
  }

  async function guardarRed() {
    setError('');
    const errorUrl = validarNombreYUrlRed(nombreRed, urlRed);
    if (errorUrl) {
      setError(errorUrl);
      return;
    }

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
    if (!redPerfil) return;
    if (!personaIdPerfil) {
      setError('Selecciona una persona de las sugerencias');
      return;
    }

    const errorUrl = validarUrlDeRed(urlPerfil, redPerfil);
    if (errorUrl) {
      setError(errorUrl);
      return;
    }

    try {
      const cliente = crearCliente(API_GESTION, token);
      await cliente.post('/api/perfiles-sociales', {
        redSocialId: redPerfil.id,
        personaId: Number(personaIdPerfil),
        urlPerfil: urlPerfil.trim()
      });
      setModalPerfil(false);
      setPersonaIdPerfil('');
      setPersonaTextoPerfil('');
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

  const buscado = normalizarTexto(busqueda);
  const redesFiltradas = redes.filter(red => {
    if (!buscado) return true;
    return (
      normalizarTexto(red.nombre).includes(buscado) ||
      normalizarTexto(red.url).includes(buscado)
    );
  });
  const perfilesFiltrados = perfiles.filter(perfil => {
    if (!buscado) return true;
    return (
      normalizarTexto(perfil.nombreRed).includes(buscado) ||
      normalizarTexto(nombreDePersona(perfil.personaId)).includes(buscado) ||
      normalizarTexto(perfil.urlPerfil).includes(buscado)
    );
  });

  return (
    <ScrollView style={styles.pantalla} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.titulo}>Redes sociales</Text>
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar redes o perfiles..."
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Catálogo de redes */}
      {redesFiltradas.map(red => (
        <View key={String(red.id)} style={styles.card}>
          <View style={[styles.linea, { backgroundColor: colores.acento }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.nombre}>{red.nombre}</Text>
            <Text style={styles.detalle} numberOfLines={1}>{red.url}</Text>
            <View style={styles.acciones}>
              <Pressable
                style={({ pressed }) => [styles.chip, pressed && styles.chipPresionado]}
                onPress={() => abrirPerfil(red)}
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
          setError('');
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
      {perfilesFiltrados.map(p => (
        <View key={`${p.redSocialId}-${p.personaId}`} style={styles.card}>
          <View style={[styles.linea, { backgroundColor: colores.primario }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.nombre}>{p.nombreRed || `Red ${p.redSocialId}`} — {nombreDePersona(p.personaId)}</Text>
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
      <ModalGenerico
        visible={modalRed}
        titulo={editandoRedId ? 'Editar red' : 'Nueva red social'}
        onClose={() => setModalRed(false)}
        footer={
          <>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable style={({ pressed }) => [styles.botonGuardar, pressed && styles.presionado]} onPress={guardarRed}>
              <Text style={styles.textoBoton}>Guardar</Text>
            </Pressable>
          </>
        }
      >
        <Text style={styles.etiqueta}>Nombre</Text>
        <TextInput style={styles.input} value={nombreRed} onChangeText={cambiarNombreRed} placeholder="Instagram" placeholderTextColor={colores.textoSuave} autoCapitalize="words" />
        <Text style={styles.etiqueta}>URL del sitio</Text>
        <TextInput style={styles.input} value={urlRed} onChangeText={setUrlRed} placeholder="https://..." placeholderTextColor={colores.textoSuave} autoCapitalize="none" />
      </ModalGenerico>

      {/* Modal perfil social */}
      <ModalGenerico
        visible={modalPerfil}
        titulo={`Nuevo perfil en ${redPerfil?.nombre || ''}`}
        onClose={() => setModalPerfil(false)}
        footer={
          <>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable style={({ pressed }) => [styles.botonGuardar, pressed && styles.presionado]} onPress={guardarPerfil}>
              <Text style={styles.textoBoton}>Guardar</Text>
            </Pressable>
          </>
        }
      >
        <Text style={styles.etiqueta}>Persona</Text>
        <PersonaSelector
          personas={personas}
          value={personaIdPerfil}
          texto={personaTextoPerfil}
          placeholder="Escribe el nombre de la persona..."
          onChangeText={valor => {
            setPersonaTextoPerfil(valor);
            if (personaIdPerfil) setPersonaIdPerfil('');
          }}
          onSeleccionar={persona => {
            setPersonaIdPerfil(String(persona.id));
            setPersonaTextoPerfil(persona.nombreCompleto || '');
            setError('');
          }}
        />
        <Text style={styles.etiqueta}>URL del perfil</Text>
        <TextInput
          style={styles.input}
          value={urlPerfil}
          onChangeText={setUrlPerfil}
          placeholder={redPerfil?.url || 'https://...'}
          placeholderTextColor={colores.textoSuave}
          autoCapitalize="none"
        />
        <Text style={styles.ayuda}>
          {redPerfil?.url
            ? `Debe empezar por ${redPerfil.url} o pertenecer a ${redPerfil.nombre}.`
            : 'Escribe la URL completa del perfil.'}
        </Text>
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
  ayuda: {
    fontSize: 11,
    color: colores.textoSuave,
    marginTop: 6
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
