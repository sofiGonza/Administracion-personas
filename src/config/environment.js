// Carga las variables de entorno definidas en el archivo .env y las expone de forma
// centralizada. TODOS los secretos (claves OAuth, EmailJS, JWT) llegan solo por aqui:
// jamas en el codigo ni en el repositorio (numeral 8.1).
require('dotenv').config();

// Origenes que siempre deben funcionar (frontend web local y desplegado).
// CORS_ORIGIN puede agregar mas, pero no quitar estos: asi una variable
// desactualizada en Render no rompe el login del frontend publicado.
const ORIGENES_WEB = [
  'http://localhost:5500',
  'http://localhost:8000',
  'http://localhost:8081',
  'http://localhost:19006',
  'https://administracion-personas-frontend.onrender.com'
];

function origenesPermitidos() {
  const configurados = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map(origen => origen.trim())
    .filter(Boolean);
  const lista = [...new Set([...ORIGENES_WEB, ...configurados])];
  return lista.includes('*') ? '*' : lista;
}

// URL a la que vuelve el navegador despues de elegir la cuenta de Google.
// Debe ser el frontend web (recibe ?codigo=... y lo canjea por el JWT).
// Si APP_REDIRECT_URL quedo con la ruta antigua de prueba (/api/auth/oauth/resultado),
// se usa el frontend desplegado para que el ingreso termine dentro de la app.
function urlRedireccionApp() {
  const configurada = (process.env.APP_REDIRECT_URL || '').trim();
  if (configurada && !configurada.includes('/api/auth/oauth/resultado')) {
    return configurada;
  }
  return (process.env.FRONTEND_URL || 'https://administracion-personas-frontend.onrender.com').replace(/\/+$/, '');
}

// Enlace profundo de la app movil. Solo se usa cuando el cliente lo pide
// explicitamente con ?redirect=... y coincide exactamente con este valor;
// asi el backend nunca redirige a una URL arbitraria (redirect abierto).
function urlRedireccionNativa() {
  const configurada = (process.env.APP_REDIRECT_URL_NATIVE || '').trim();
  // miapp://login cae en la pantalla de ingreso (ruta existente). El codigo
  // ?codigo=... llega como parametro y la app lo canjea por el JWT.
  return configurada || 'miapp://login';
}

const environment = {
  db: {
    url: process.env.DATABASE_URL || '',
    ssl: (process.env.DB_SSL || 'true') === 'true'
  },
  server: {
    port: Number(process.env.PORT) || Number(process.env.SERVER_PORT) || 3001
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'clave-de-desarrollo-cambiar',
    expiraSegundos: Number(process.env.JWT_EXPIRA_SEGUNDOS) || 28800
  },
  emailjs: {
    serviceId: process.env.EMAILJS_SERVICE_ID || '',
    templateId: process.env.EMAILJS_TEMPLATE_ID || '',
    publicKey: process.env.EMAILJS_PUBLIC_KEY || '',
    privateKey: process.env.EMAILJS_PRIVATE_KEY || ''
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/auth/google/callback'
  },
  // URL publica del servicio: se usa para armar el enlace de verificacion de 24 h.
  // Render la inyecta automaticamente como RENDER_EXTERNAL_URL.
  authPublicUrl: (process.env.AUTH_PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:3001').replace(/\/+$/, ''),
  appRedirectUrl: urlRedireccionApp(),
  appRedirectUrlNative: urlRedireccionNativa(),
  cors: {
    origin: origenesPermitidos()
  }
};

module.exports = environment;
