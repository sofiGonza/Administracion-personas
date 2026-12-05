// Carga las variables de entorno definidas en el archivo .env y las expone de forma
// centralizada. TODOS los secretos (claves OAuth, EmailJS, JWT) llegan solo por aqui:
// jamas en el codigo ni en el repositorio (numeral 8.1).
require('dotenv').config();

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
  appRedirectUrl: process.env.APP_REDIRECT_URL || 'http://localhost:3001/api/auth/oauth/resultado',
  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:5500,http://localhost:8000,http://localhost:8081,http://localhost:19006,https://administracion-personas-frontend.onrender.com')
      .split(',')
      .map(origen => origen.trim())
  }
};

module.exports = environment;
