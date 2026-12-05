// Iconos del menú y las acciones (igual patrón que components/utls/icons de StoreApp)
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import Feather from '@expo/vector-icons/Feather';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';

export function IconInicio({ color, size = 24 }) {
  return <AntDesign name="home" size={size} color={color} />;
}

export function IconPersonas({ color, size = 24 }) {
  return <MaterialIcons name="people" size={size} color={color} />;
}

export function IconTelefonos({ color, size = 24 }) {
  return <Feather name="phone" size={size} color={color} />;
}

export function IconRedes({ color, size = 24 }) {
  return <FontAwesome6 name="share-nodes" size={size} color={color} />;
}

export function IconReporte({ color, size = 24 }) {
  return <MaterialIcons name="picture-as-pdf" size={size} color={color} />;
}

export function IconSalir({ color = coloresTexto(), size = 24 }) {
  return <Feather name="log-out" size={size} color={color} />;
}

function coloresTexto() {
  return '#1C2430';
}
