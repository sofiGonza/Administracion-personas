// Contexto de autenticación (misma lógica que AuthContext de StoreApp):
// guarda la sesión en AsyncStorage y la restaura al abrir la app.
// También completa el ingreso con Google: el backend redirige al frontend con
// un código de un solo uso y aquí se canjea por el JWT.
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_AUTH, STORAGE_KEYS } from '../config';

const AuthContext = createContext();

// Lee el código ?codigo=... con el que el backend vuelve de Google.
function leerCodigoOAuthWeb() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('codigo');
}

async function leerCodigoOAuthNativo() {
  const url = await Linking.getInitialURL();
  if (!url) return null;
  const coincidencia = url.match(/[?&]codigo=([^&]+)/);
  return coincidencia ? decodeURIComponent(coincidencia[1]) : null;
}

// Quita el código de la barra de direcciones para que al recargar no se reutilice.
function limpiarCodigoOAuthWeb() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}

export default function AuthProvider({ children }) {
  const [isSession, setIsSession] = useState(null); // null = cargando, false = sin sesión, objeto = con sesión
  const [token, setToken] = useState(null);
  const [errorOAuth, setErrorOAuth] = useState('');
  const oauthProcesado = useRef(false);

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

  // Guarda sesión + token tras un login exitoso (correo o Google).
  // La sesión en memoria se activa primero para que la navegación no dependa de
  // que AsyncStorage funcione (en web puede fallar en modo privado).
  const iniciarSesion = async (cuenta, tokenRecibido) => {
    setIsSession(cuenta);
    setToken(tokenRecibido);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.session, JSON.stringify(cuenta));
      await AsyncStorage.setItem(STORAGE_KEYS.token, tokenRecibido);
    } catch (error) {
      console.error('No fue posible persistir la sesión:', error);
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

  // Al abrir la app: si venimos del callback de Google, canjea el código por el
  // JWT y entra directo; si no, restaura la sesión guardada.
  useEffect(() => {
    if (oauthProcesado.current) return;
    oauthProcesado.current = true;

    (async () => {
      try {
        const codigo = Platform.OS === 'web' ? leerCodigoOAuthWeb() : await leerCodigoOAuthNativo();
        if (codigo) {
          limpiarCodigoOAuthWeb();
          const respuesta = await axios.post(`${API_AUTH}/api/auth/oauth/token`, { codigo });
          await iniciarSesion(respuesta.data.cuenta, respuesta.data.token);
          return;
        }
      } catch (error) {
        setErrorOAuth(
          error?.response?.data?.error ||
            'No fue posible completar el ingreso con Google. Intenta de nuevo.'
        );
      }
      await isLoginUser();
    })();
  }, []);

  const limpiarErrorOAuth = () => setErrorOAuth('');

  return (
    <AuthContext.Provider
      value={{ isSession, token, iniciarSesion, cerrarSesion, errorOAuth, limpiarErrorOAuth }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
