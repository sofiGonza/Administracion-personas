// Modal genérico reutilizable: tarjeta centrada sobre el fondo de la app, con
// cabecera fija (título + X) y cuerpo desplazable. Se adapta a cualquier tamaño
// de pantalla: respeta las barras del sistema (notch, barra de estado y de
// navegación), nunca supera el alto visible y el botón de acción queda fijo al
// pie para que no se esconda con el teclado ni con formularios largos.
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colores, radios, tipografia } from '../../src/theme/tokens';

export default function ModalGenerico({ visible, titulo, onClose, footer, children }) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  // Margen que deja libres la barra de estado y la de navegación del teléfono.
  const margenSuperior = Math.max(insets.top, 12);
  const margenInferior = Math.max(insets.bottom, 12);
  const alturaMaxima = Math.max(260, height - margenSuperior - margenInferior);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent={Platform.OS === 'android'}
      navigationBarTranslucent={Platform.OS === 'android'}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={[styles.fondo, { paddingTop: margenSuperior, paddingBottom: margenInferior }]}
        behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
      >
        {/* Tocar fuera de la tarjeta cierra el modal. */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Cerrar modal" />

        <View style={[styles.tarjeta, { maxHeight: alturaMaxima }]}>
          <View style={styles.cabecera}>
            <Text style={styles.tituloModal} numberOfLines={2}>
              {titulo}
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              style={({ pressed }) => [styles.botonCerrar, pressed && styles.botonCerrarPresionado]}
            >
              <Text style={styles.cerrar}>✕</Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.cuerpo}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
          >
            {children}
          </ScrollView>

          {footer ? <View style={styles.pie}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 32, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16
  },
  tarjeta: {
    width: '100%',
    maxWidth: 560,
    flexShrink: 1,
    backgroundColor: colores.fondo,
    borderRadius: radios.card,
    borderWidth: 1,
    borderColor: colores.borde,
    overflow: 'hidden',
    elevation: 12
  },
  cabecera: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 18,
    backgroundColor: colores.superficie,
    borderBottomWidth: 1,
    borderBottomColor: colores.borde
  },
  tituloModal: {
    ...tipografia.titulo,
    flex: 1,
    fontSize: 18,
    marginRight: 12
  },
  botonCerrar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colores.primarioSuave
  },
  botonCerrarPresionado: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }]
  },
  cerrar: {
    fontSize: 18,
    lineHeight: 20,
    color: colores.primario,
    fontWeight: '700'
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 0
  },
  cuerpo: {
    padding: 18,
    paddingBottom: 20
  },
  pie: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: colores.superficie,
    borderTopWidth: 1,
    borderTopColor: colores.borde
  }
});
