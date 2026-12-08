// Modal genérico reutilizable: cabecera con título y botón de cierre
// (corregido respecto al ModalGenery de StoreApp: recibe children reales)
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colores, radios, tipografia } from '../../src/theme/tokens';

export default function ModalGenerico({ visible, titulo, onClose, children }) {
  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.contenido}>
        <View style={styles.cabecera}>
          <Text style={styles.tituloModal}>{titulo}</Text>
          <Pressable onPress={onClose} hitSlop={10}>
            <Text style={styles.cerrar}>✕</Text>
          </Pressable>
        </View>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.cuerpo}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  contenido: {
    flex: 1,
    backgroundColor: colores.fondo
  },
  cabecera: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colores.superficie,
    borderBottomWidth: 1,
    borderBottomColor: colores.borde
  },
  tituloModal: {
    ...tipografia.titulo,
    fontSize: 18
  },
  cerrar: {
    fontSize: 20,
    color: colores.textoSuave,
    fontWeight: '700'
  },
  scroll: {
    flex: 1
  },
  cuerpo: {
    padding: 20,
    paddingBottom: 40
  }
});
