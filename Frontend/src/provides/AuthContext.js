// Contexto de autenticación (misma lógica que AuthContext de StoreApp):
// guarda la sesión en AsyncStorage y la restaura al abrir la app.
import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../config';

const AuthContext = createContext();

export default function AuthProvider({ children }) {
  const [isSession, setIsSession] = useState(null); // null = cargando, false = sin sesión, objeto = con sesión
  const [token, setToken] = useState(null);

  const isLoginUser = async () => {
    try {
      const guardada = await AsyncStorage.getItem(STORAGE_KEYS.session);
      const tokenGuardado = await AsyncStorage.getItem(STORAGE_KEYS.token);
      if (guardada) {
        setIsSession(JSON.parse(guardada));
        setToken(tokenGuardado);
      } else {
        setIsSession(false);
      }
    } catch (error) {
      console.error(error);
      setIsSession(false);
    }
  };

  useEffect(() => {
    isLoginUser();
  }, []);

  // Guarda sesión + token tras un login exitoso (correo o OAuth)
  const iniciarSesion = async (cuenta, tokenRecibido) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.session, JSON.stringify(cuenta));
      await AsyncStorage.setItem(STORAGE_KEYS.token, tokenRecibido);
      setIsSession(cuenta);
      setToken(tokenRecibido);
    } catch (error) {
      console.error(error);
    }
  };

  // Cierra la sesión y limpia el almacenamiento
  const cerrarSesion = async () => {
    try {
      await AsyncStorage.multiRemove([STORAGE_KEYS.session, STORAGE_KEYS.token]);
      setIsSession(false);
      setToken(null);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <AuthContext.Provider value={{ isSession, token, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
