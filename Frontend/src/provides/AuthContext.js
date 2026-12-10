// Contexto de autenticación (misma lógica que AuthContext de StoreApp):
// guarda la sesión en AsyncStorage y la restaura al abrir la app.
// También completa el ingreso con Google: el backend redirige al frontend web o
// al enlace profundo de la app con un código de un solo uso, y aquí se canjea
// por el JWT.
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_AUTH, STORAGE_KEYS } from '../config';

const AuthContext = createContext();

// Lee el código ?codigo=... de una URL (callback web o enlace profundo nativo).
function leerCodigoOAuthDeUrl(url) {
  if (!url) return null;
  const coincidencia = url.match(/[?&]codigo=([^&]+)/);
  return coincidencia ? decodeURIComponent(coincidencia[1]) : null;
}

function leerCodigoOAuthWeb() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('codigo');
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
  // Evita canjear dos veces el mismo código (por ejemplo, si la URL inicial y
  // el evento de enlace profundo llegan casi al mismo tiempo).
  const codigosProcesados = useRef(new Set());
  const oauthEnCurso = useRef(false);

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

  const limpiarErrorOAuth = () => setErrorOAuth('');

  // Canjea un código de un solo uso por el JWT. Devuelve true si ya hay sesión
  // (o si otro intento con el mismo código está en curso).
  const canjearCodigo = async (codigo) => {
    if (!codigo) return false;
    if (codigosProcesados.current.has(codigo)) return oauthEnCurso.current;

    codigosProcesados.current.add(codigo);
    oauthEnCurso.current = true;
    try {
      const respuesta = await axios.post(`${API_AUTH}/api/auth/oauth/token`, { codigo });
      await iniciarSesion(respuesta.data.cuenta, respuesta.data.token);
      setErrorOAuth('');
      return true;
    } catch (error) {
      oauthEnCurso.current = false;
      setErrorOAuth(
        error?.response?.data?.error ||
          'No fue posible completar el ingreso con Google. Intenta de nuevo.'
      );
      return false;
    }
  };

  // Canjea el ?codigo=... de una URL de retorno (web o enlace profundo).
  // La usa el botón de Google cuando la sesión de navegador se cierra sola.
  const procesarUrlOAuth = async (url) => {
    const codigo = leerCodigoOAuthDeUrl(url);
    if (!codigo) return false;
    return canjearCodigo(codigo);
  };

  // Al abrir la app: si venimos del callback de Google, canjea el código por el
  // JWT y entra directo; si no, restaura la sesión guardada. En móvil también
  // escucha los enlaces que llegan con la app ya abierta (el caso normal cuando
  // el navegador vuelve a la app después de elegir la cuenta de Google).
  useEffect(() => {
    let activo = true;

    (async () => {
      const codigo =
        Platform.OS === 'web'
          ? leerCodigoOAuthWeb()
          : leerCodigoOAuthDeUrl(await Linking.getInitialURL());

      if (codigo) {
        limpiarCodigoOAuthWeb();
        const entro = await canjearCodigo(codigo);
        if (entro || oauthEnCurso.current) return;
      }

      if (activo) await isLoginUser();
    })();

    let suscripcion;
    if (Platform.OS !== 'web') {
      suscripcion = Linking.addEventListener('url', ({ url }) => {
        canjearCodigo(leerCodigoOAuthDeUrl(url));
      });
    }

    return () => {
      activo = false;
      if (suscripcion) suscripcion.remove();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ isSession, token, iniciarSesion, cerrarSesion, errorOAuth, limpiarErrorOAuth, procesarUrlOAuth }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
