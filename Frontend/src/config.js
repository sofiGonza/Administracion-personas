// Configuración central de la API.
//
// - En desarrollo (`expo start`) se usan las variables EXPO_PUBLIC_* del archivo
//   `.env`, que apuntan a los servicios locales.
// - Al compilar para producción (`npm run build:web` o un build de EAS) se usan
//   automáticamente las URLs desplegadas en Render. Así el sitio publicado nunca
//   se queda apuntando a localhost aunque el `.env` local exista.
//
// Si algún día cambias de dominio, edita URLS_DESPLEGADAS o define las variables
// EXPO_PUBLIC_API_*_PROD antes de compilar.
const URLS_DESPLEGADAS = {
  auth: process.env.EXPO_PUBLIC_API_AUTH_URL_PROD || 'https://administracion-personas.onrender.com',
  gestion: process.env.EXPO_PUBLIC_API_GESTION_URL_PROD || 'https://administracion-personas-1.onrender.com',
  reportes: process.env.EXPO_PUBLIC_API_REPORTES_URL_PROD || 'https://administracion-personas-reportes.onrender.com'
};

const URLS_LOCALES = {
  auth: process.env.EXPO_PUBLIC_API_AUTH_URL || 'http://localhost:3001',
  gestion: process.env.EXPO_PUBLIC_API_GESTION_URL || 'http://localhost:3000',
  reportes: process.env.EXPO_PUBLIC_API_REPORTES_URL || 'http://localhost:3002'
};

const ES_PRODUCCION = process.env.NODE_ENV === 'production';
const URLS = ES_PRODUCCION ? URLS_DESPLEGADAS : URLS_LOCALES;

export const API_AUTH = URLS.auth;
export const API_GESTION = URLS.gestion;
export const API_REPORTES = URLS.reportes;

// Claves de AsyncStorage para la sesión persistente
export const STORAGE_KEYS = {
  session: '@administracion/session',
  token: '@administracion/token'
};

// Enlace profundo de la app: cae en la pantalla de login, que canjea el
// ?codigo=... que devuelve el backend tras el ingreso con Google.
export const APP_SCHEME = 'miapp://login';
