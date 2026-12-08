// Selector de persona con autocompletado. Evita pedir el ID a mano: al escribir
// la primera letra muestra las personas cuyo nombre coincide.
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colores, radios } from '../../src/theme/tokens';
import { coincideNombre } from '../../src/utils/texto';

export default function PersonaSelector({
  personas = [],
  value = '',
  texto = '',
  onChangeText,
  onSeleccionar,
  placeholder = 'Escribe el nombre de la persona...'
}) {
  const [abierto, setAbierto] = useState(false);

  const sugerencias = useMemo(() => {
    if (!texto.trim()) return [];
    return personas.filter(p => coincideNombre(p.nombreCompleto, texto)).slice(0, 6);
  }, [personas, texto]);

  const mostrarLista = abierto && texto.trim().length > 0;

  return (
    <View>
      <TextInput
        style={styles.input}
        value={texto}
        onChangeText={valor => {
          setAbierto(true);
          onChangeText?.(valor);
        }}
        placeholder={placeholder}
        placeholderTextColor={colores.textoSuave}
        autoCapitalize="words"
      />

      {mostrarLista ? (
        <View style={styles.lista}>
          {sugerencias.length === 0 ? (
            <Text style={styles.vacio}>Sin coincidencias. Revisa el nombre o sigue escribiendo.</Text>
          ) : (
            sugerencias.map(persona => (
              <Pressable
                key={String(persona.id)}
                style={({ pressed }) => [styles.opcion, pressed && styles.opcionPresionada]}
                onPress={() => {
                  setAbierto(false);
                  onSeleccionar?.(persona);
                }}
              >
                <Text style={styles.nombre}>{persona.nombreCompleto}</Text>
                <Text style={styles.detalle}>
                  ID {persona.id}
                  {persona.ciudadDomicilio ? ` · ${persona.ciudadDomicilio}` : ''}
                </Text>
              </Pressable>
            ))
          )}
        </View>
      ) : null}

      {value ? <Text style={styles.elegida}>Persona seleccionada: {texto}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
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
  lista: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.input,
    backgroundColor: colores.superficie,
    overflow: 'hidden'
  },
  opcion: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colores.borde
  },
  opcionPresionada: {
    backgroundColor: colores.primarioSuave
  },
  nombre: {
    fontSize: 14,
    fontWeight: '700',
    color: colores.texto
  },
  detalle: {
    fontSize: 12,
    color: colores.textoSuave,
    marginTop: 2
  },
  vacio: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: colores.textoSuave
  },
  elegida: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    color: colores.exito
  }
});
