// Barra de búsqueda reutilizable (mismo patrón que SearchBar de StoreApp,
// con los tokens de este proyecto)
import { View, TextInput, StyleSheet } from 'react-native';
import { colores, radios } from '../../src/theme/tokens';

export default function SearchBar({ value, onChangeText, placeholder = 'Buscar...' }) {
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchBar}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colores.textoSuave}
        autoCapitalize="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 16
  },
  searchBar: {
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.input,
    height: 48,
    paddingHorizontal: 16,
    fontSize: 14,
    color: colores.texto
  }
});
