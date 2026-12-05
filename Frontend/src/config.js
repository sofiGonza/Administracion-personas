// Configuración central de la API: las tres direcciones vienen de variables de
// entorno de Expo (EXPO_PUBLIC_*), igual que en StoreApp (EXPO_PUBLIC_API_URL).
export const API_AUTH = process.env.EXPO_PUBLIC_API_AUTH_URL || 'http://localhost:3001';
export const API_GESTION = process.env.EXPO_PUBLIC_API_GESTION_URL || 'http://localhost:3000';
export const API_REPORTES = process.env.EXPO_PUBLIC_API_REPORTES_URL || 'http://localhost:3002';

// Claves de AsyncStorage para la sesión persistente
export const STORAGE_KEYS = {
  session: '@administracion/session',
  token: '@administracion/token'
};

// Enlace profundo configurado en APP_REDIRECT_URL del backend para la revisión
export const APP_SCHEME = 'miapp://auth';
