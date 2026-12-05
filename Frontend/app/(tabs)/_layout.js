// Menú inferior de pestañas (Bottom Tabs de @react-navigation/bottom-tabs,
// montado con <Tabs> de expo-router — esto es lo que buscabas).
// Estilo sobrio empresarial: superficie blanca, azul profundo al activarse.
import { Tabs } from 'expo-router';
import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { colores } from '../../src/theme/tokens';
import { useAuth } from '../../src/provides/AuthContext';
import { IconInicio, IconPersonas, IconTelefonos, IconRedes, IconReporte } from '../../components/utls/icons';

export default function TabsLayout() {
  const { isSession } = useAuth();
  const router = useRouter();
  const segmentos = useSegments();

  // Proteccion de ruta: sin sesion activa, el menu lleva al login
  useEffect(() => {
    if (isSession === false && segmentos[0] === '(tabs)') {
      router.replace('/login');
    }
  }, [isSession, segmentos]);

  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: colores.superficie,
          borderTopWidth: 1,
          borderTopColor: colores.borde,
          elevation: 8,
          height: 78,
          paddingBottom: 10,
          paddingTop: 8
        },
        tabBarActiveTintColor: colores.tabActivo,
        tabBarInactiveTintColor: colores.tabInactivo,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600'
        },
        headerShown: false
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ focused, color }) => <IconInicio color={focused ? colores.tabActivo : colores.tabInactivo} size={24} />
        }}
      />
      <Tabs.Screen
        name="personas"
        options={{
          title: 'Personas',
          tabBarIcon: ({ focused }) => <IconPersonas color={focused ? colores.tabActivo : colores.tabInactivo} size={24} />
        }}
      />
      <Tabs.Screen
        name="telefonos"
        options={{
          title: 'Teléfonos',
          tabBarIcon: ({ focused }) => <IconTelefonos color={focused ? colores.tabActivo : colores.tabInactivo} size={24} />
        }}
      />
      <Tabs.Screen
        name="redes"
        options={{
          title: 'Redes',
          tabBarIcon: ({ focused }) => <IconRedes color={focused ? colores.tabActivo : colores.tabInactivo} size={24} />
        }}
      />
      <Tabs.Screen
        name="reporte"
        options={{
          title: 'Reporte',
          tabBarIcon: ({ focused }) => <IconReporte color={focused ? colores.tabActivo : colores.tabInactivo} size={24} />
        }}
      />
    </Tabs>
  );
}
