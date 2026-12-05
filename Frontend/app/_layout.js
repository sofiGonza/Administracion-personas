// Layout raíz: envuelve todo en el AuthProvider (sesión persistente) y monta
// el Stack con el login fuera de las pestañas (igual que StoreApp).
import { Stack } from 'expo-router';
import AuthProvider from '../src/provides/AuthContext';

export default function Layout() {
  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack>
    </AuthProvider>
  );
}
