# Administración Personas — Backend de microservicios

Backend en **Node.js + Express** con arquitectura de **microservicios** para administrar la información de personal (personas, teléfonos, redes sociales y perfiles sociales), con **autenticación** por correo verificado (EmailJS), **OAuth 2.0** con Google y **reportes en PDF**. Los datos viven en **PostgreSQL (Supabase)**, separados en dos esquemas. Los tres servicios están desplegados en **Render** y el frontend **Expo / React Native Web** se publica como sitio estático en Render. El ingreso con Facebook se retiró: el único proveedor social es Google.

## Contenido

- [Descripción y diagrama](#descripción-y-diagrama)
- [Estado del proyecto](#estado-del-proyecto)
- [Qué se trabajó](#qué-se-trabajó)
- [Ramas, plataformas y direcciones](#ramas-plataformas-y-direcciones)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Instalación local](#instalación-local)
- [Variables de entorno](#variables-de-entorno-por-rama-de-servicio)
- [Configuración de Google y EmailJS](#configuración-de-google-y-emailjs)
- [Paquete usado para el PDF](#paquete-usado-para-el-pdf)
- [Documentación interactiva (Swagger)](#documentación-interactiva-swagger)
- [Tabla de endpoints](#tabla-de-endpoints)
- [Patrones de diseño](#tabla-de-patrones-de-diseño)
- [Scripts SQL](#scripts-sql)
- [Despliegue paso a paso](#despliegue-paso-a-paso)
- [Despliegue del frontend](#despliegue-del-frontend-expo-web)
- [Colección Postman](#colección-postman)
- [Evidencias](#evidencias)
- [Verificación realizada](#verificación-realizada)
- [Solución de problemas](#solución-de-problemas)
- [Integración con React Native](#integración-con-react-native)

## Descripción y diagrama

```
                       App React Native / Postman
                                  |  HTTPS + Authorization: Bearer <JWT>
                +-----------------+------------------+
                |                 |                  |
     1. AUTENTICACIÓN    2. GESTIÓN DE PERSONAL   3. REPORTES
     rama srv-           rama srv-gestion         rama srv-reportes
     autenticacion       puerto 3000              puerto 3002
     puerto 3001         esquema personal_        sin base de datos:
     esquema authent     management               pide los datos por
     ication             CRUD de personas,        HTTPS a gestión
     registro, verif.,   teléfonos, redes y       (reenvía el JWT)
     login, OAuth,       perfiles                 y genera el PDF
     firma el JWT        verifica el JWT          con pdfkit
                |                 |                  |
                v                 v                  |
        [Externos: Google,  [Supabase: esquema      |
         EmailJS]            personal_management]   |
                \                 |                 /
                 \_______ la autenticación comparte JWT_SECRET con ______/
                             los otros dos servicios
```

- **JWT compartido**: `srv-autenticacion` firma el token (HS256); `srv-gestion` y `srv-reportes` lo verifican con el mismo `JWT_SECRET`.
- **Separación de datos**: cada microservicio usa SOLO su esquema de Supabase. Ninguno consulta las tablas de otro; reportes obtiene la información por HTTPS.
- **Capas por servicio**: `rutas → middleware → controladores → services → repositories → modelos`.
- **Errores uniformes**: todas las respuestas de error usan `{ "error": "mensaje", "detalles": [] }`.

## Estado del proyecto

| Componente | Estado | Verificación |
|---|---|---|
| `srv-autenticacion` | ✅ Funcional | Registro, verificación por código y enlace, reenvío, login, perfil, Google OAuth y EmailJS |
| `srv-gestion` | ✅ Funcional | CRUD de personas, teléfonos, redes y perfiles; validaciones y borrado lógico |
| `srv-reportes` | ✅ Funcional | PDF generado desde los datos de gestión; 401 sin token |
| Base de datos (Supabase) | ✅ Actualizada | Esquemas, restricciones y datos de ejemplo sincronizados |
| Frontend (Expo) | ✅ Desplegable | Facebook retirado, tipo de teléfono `Otro`, consumo de las tres APIs y build web listo para Render/Vercel/Netlify |
| Documentación y evidencias | ✅ Completa | README, `PROMPT.md`, Swagger UI en cada servicio, SQL, Postman y capturas |

Última verificación: **2026-12-06**, en local y contra los tres servicios desplegados en Render. Detalle en [Verificación realizada](#verificación-realizada).

## Qué se trabajó

- Autenticación completa con correo verificado: código de 6 dígitos (15 min) y enlace de 24 h, ambos de un solo uso y guardados como hash; máximo 5 intentos; reenvío que anula la verificación anterior; login solo con cuentas verificadas.
- Ingreso con Google OAuth 2.0 y vinculación de identidades por correo. Se retiró por completo Facebook del código, frontend, SQL, Postman y documentación.
- Envío de correos con `@emailjs/nodejs` desde el backend, con la variable opcional `enlace` para la plantilla.
- Gestión de personal por capas con validaciones de negocio: `PUT` con actualización parcial, rechazo de fechas futuras, borrado lógico, tipos de teléfono `Celular`, `Fijo`, `Trabajo`, `Otro`, y respuestas 409 para duplicados.
- Reportes en PDF con `pdfkit`: el servicio pide los datos a gestión por HTTPS reenviando el JWT, arma el documento en memoria y lo entrega con `Content-Type: application/pdf`.
- Base de datos Supabase alineada con el código: `UNIQUE(nombre)` en redes sociales, `CHECK` de tipos de teléfono y de proveedores OAuth.
- Corrección de errores reales detectados en pruebas: IDs numéricos en perfiles sociales, duplicados de redes sociales, serialización de fechas, verificación por enlace y conteo de intentos.
- Frontend: pantalla de login sin Facebook, catálogo de teléfonos con `Otro`, configuración de URLs locales/producción y build web estático (`npm run build:web`).
- Documentación: README, `PROMPT.md`, `Frontend/DEPLOY.md`, Swagger UI (`/api-docs`) en cada microservicio, Postman con URLs reales, scripts SQL y capturas de evidencia.

El registro detallado de los prompts y del trabajo realizado está en **[`PROMPT.md`](PROMPT.md)**.

## Ramas, plataformas y direcciones

| Componente | Rama | Plataforma | Dirección pública | Puerto local |
|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | Render (Web Service) | https://administracion-personas.onrender.com | 3001 |
| Gestión de personal | `srv-gestion` | Render (Web Service) | https://administracion-personas-1.onrender.com | 3000 |
| Reportes | `srv-reportes` | Render (Web Service) | https://administracion-personas-reportes.onrender.com | 3002 |
| Frontend web | `main` | Render (Static Site) | https://administracion-personas-frontend.onrender.com | 8081 (`expo start --web`) |

> Si cambias de proveedor o de proyecto, actualiza esta tabla, los `.env`, `Frontend/src/config.js` y las variables de la colección Postman. La rama `main` se despliega como **sitio estático del frontend** y además contiene documentación, scripts SQL, Postman y evidencias.

Cada rama de servicio tiene su propio `package.json`, su `.env.example` y su comando `npm start`. Las ramas de servicio **no se fusionan** entre sí ni en `main`.

## Estructura del repositorio

```
main
├─ README.md                  Documentación general (este archivo)
├─ PROMPT.md                  Prompts y registro del trabajo realizado
├─ Frontend/                  App Expo / React Native Web
│  ├─ DEPLOY.md               Guía de despliegue del frontend
│  ├─ vercel.json             Build y rewrite para Vercel
│  └─ public/_redirects       Rewrite para Netlify
├─ docs/evidencias/           Capturas y PDF de ejemplo
├─ parametrization/           Scripts SQL de Supabase
├─ postman/                   Colección Postman
└─ Backend/                   Carpeta espejo de documentación, SQL y Postman para la entrega
```

Las ramas `srv-autenticacion`, `srv-gestion` y `srv-reportes` contienen únicamente el código de su microservicio (`src/`, `package.json`, `.env.example`).

## Instalación local

Requisitos: **Node.js 20.12 o superior**, una cuenta de **Supabase** y (opcional para correos) una cuenta de **EmailJS**.

```bash
# 1. Base de datos: crea un proyecto en Supabase y ejecuta los scripts de parametrization/
#    en el SQL Editor (01 y 02 crean los dos esquemas con datos de ejemplo).

# 2. Gestión de personal
git checkout srv-gestion
cp .env.example .env          # completa DATABASE_URL y JWT_SECRET
npm install
npm start                     # http://localhost:3000

# 3. Autenticación (en otra terminal)
git checkout srv-autenticacion
cp .env.example .env          # completa DATABASE_URL, JWT_SECRET (el mismo), EmailJS y OAuth
npm install
npm start                     # http://localhost:3001

# 4. Reportes (en otra terminal)
git checkout srv-reportes
cp .env.example .env          # completa GESTION_URL y JWT_SECRET (el mismo)
npm install
npm start                     # http://localhost:3002
```

`GET /` en cada servicio responde un JSON que confirma que está activo.

> Los servicios se desarrollan en ramas distintas. Si no quieres cambiar de rama en el mismo directorio, crea un worktree por rama (`git worktree add ../wt-gestion srv-gestion`) y ejecuta cada `npm start` en su propia carpeta.

### App móvil (Expo / React Native)

```bash
cd Frontend
cp .env.example .env          # EXPO_PUBLIC_API_AUTH_URL, ..._GESTION_URL, ..._REPORTES_URL
npm install
npm start                     # Expo: tecla w (web), a (Android) o i (iOS)

# Compilar el sitio web estático para publicarlo
npm run build:web             # genera Frontend/dist
```

La app lee su configuración de `Frontend/src/config.js`:

- **Desarrollo** (`expo start`): usa `Frontend/.env` y apunta a `http://localhost:3000`, `:3001` y `:3002`.
- **Producción** (`npm run build:web` o EAS): usa automáticamente las URLs desplegadas de Render, sin depender del `.env` local.

El esquema `miapp://auth` está configurado en `app.json` para el regreso del OAuth. La guía completa de publicación está en **[`Frontend/DEPLOY.md`](Frontend/DEPLOY.md)**.

## Variables de entorno (por rama de servicio)

### srv-autenticacion (rama srv-autenticacion)

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Cadena de conexión al pooler de Supabase (solo esquema `authentication`) |
| `DB_SSL` | `true` para conexión cifrada (obligatoria en Supabase) |
| `SERVER_PORT` | Puerto local (3001); en la nube la plataforma inyecta `PORT` |
| `JWT_SECRET` | Clave compartida por los TRES servicios |
| `JWT_EXPIRA_SEGUNDOS` | Duración del JWT (ej. `28800` = 8 horas) |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Credenciales de EmailJS (Account → Security → permitir peticiones que no son de navegador) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Credenciales OAuth de Google Cloud Console |
| `AUTH_PUBLIC_URL` | URL pública del servicio para armar el enlace de verificación de 24 h (en Render se usa `RENDER_EXTERNAL_URL` automáticamente) |
| `APP_REDIRECT_URL` | URL del frontend a la que vuelve Google con el código de un solo uso (en Render: `https://administracion-personas-frontend.onrender.com`; en local: `http://localhost:8081`) |
| `CORS_ORIGIN` | Orígenes permitidos separados por coma |

### srv-gestion (rama srv-gestion)

`DATABASE_URL`, `DB_SSL`, `SERVER_PORT`, `JWT_SECRET` (el mismo), `CORS_ORIGIN`.

### srv-reportes (rama srv-reportes)

| Variable | Descripción |
|---|---|
| `GESTION_URL` | Dirección pública de gestión de personal (ej. `https://administracion-personas-1.onrender.com`) |
| `GESTION_TIMEOUT_MS` | Tiempo máximo de espera de la llamada a gestión (por defecto `45000`) |
| `JWT_SECRET` | El mismo de autenticación |
| `SERVER_PORT`, `CORS_ORIGIN` | Puerto local y orígenes permitidos |

> **Render:** configura `GESTION_URL=https://administracion-personas-1.onrender.com` en el servicio de reportes. Si falta, el código usa esa dirección como respaldo cuando detecta `RENDER`; en local usa `http://localhost:3000`. La variable de entorno siempre tiene prioridad.

**Nunca subas el archivo `.env` al repositorio**: en local vive fuera del control de versiones y en la nube se configura en el panel de Render/Vercel.

## Configuración de Google y EmailJS

### Google (Google Cloud Console)

1. Crea un proyecto y en **APIs & Services → Credentials** crea un **OAuth client ID** de tipo *Web application*.
2. Registra la dirección de retorno **del backend**: `https://TU-SERVICIO/api/auth/google/callback` (agrega también la de local si pruebas con túnel HTTPS). No cambies esta URL por la del frontend: Google vuelve al backend y el backend redirige al frontend con el código de un solo uso.
3. Agrega tu correo como **usuario de prueba** (OAuth consent screen en modo Testing).
4. Copia Client ID y Client Secret a las variables `GOOGLE_*` del panel del servicio.

### EmailJS

1. Crea una cuenta en emailjs.com, conecta un servicio de correo (ej. Gmail) y crea la **plantilla**. El backend envía varios alias para que funcione con la plantilla que tengas:
   - Destinatario: `{{email}}`, `{{to_email}}`, `{{correo}}`, `{{destinatario}}` o `{{to}}`
   - Nombre: `{{nombre}}`, `{{name}}`, `{{user_name}}` o `{{to_name}}`
   - Código: `{{codigo}}`, `{{code}}`, `{{verification_code}}` u `{{otp}}`
   - Enlace: `{{enlace}}`, `{{link}}` o `{{verification_link}}`
   - Cuerpo completo: `{{mensaje}}`, `{{message}}`, `{{content}}` o `{{body}}` (incluye el código y el enlace)
   - La plantilla **debe** usar alguno de los alias de destinatario en el campo *To Email*; si ese campo queda vacío, EmailJS responde `422 The recipients address is empty`.
2. En **Account → Security** activa las peticiones que no son de navegador (necesarias para `@emailjs/nodejs`).
3. Copia Service ID, Template ID, Public Key y Private Key a las variables `EMAILJS_*`.
4. El plan gratuito permite 200 envíos al mes y 1 petición por segundo; cuida la cuota.
5. Si cambias la plantilla, conserva al menos `{{email}}` en *To Email* y `{{message}}` (o `{{codigo}}`) en el cuerpo. La respuesta del backend ahora informa el error real de EmailJS en lugar de decir siempre que el correo se envió.

### APP_REDIRECT_URL (ingreso con Google)

Debe apuntar al **frontend**, que recibe `?codigo=...` y lo canjea por el JWT:

- **Frontend desplegado:** `https://administracion-personas-frontend.onrender.com`
- **Frontend local:** `http://localhost:8081`
- **App móvil:** el enlace profundo, ej. `miapp://auth`

Flujo completo: el botón **Continuar con Google** abre la selección de cuenta de Google (`prompt=select_account`); al elegir una cuenta, Google vuelve al callback del backend, el backend genera un código de un solo uso y redirige al frontend; el frontend canjea el código en `POST /api/auth/oauth/token`, guarda la sesión y entra a las pestañas.

Si `APP_REDIRECT_URL` quedó con la ruta antigua `/api/auth/oauth/resultado`, el servicio usa automáticamente el frontend desplegado para que el ingreso termine dentro de la app.

## Paquete usado para el PDF

El reporte se genera con **[pdfkit](https://www.npmjs.com/package/pdfkit)**:

```bash
npm install pdfkit     # ya declarado en dependencies de la rama srv-reportes
```

Genera el documento en memoria (Buffer) y lo responde directamente: no depende de archivos guardados en el servidor.

## Documentación interactiva (Swagger)

Cada microservicio publica **Swagger UI** con todos sus endpoints, métodos, parámetros, cuerpos de ejemplo y respuestas. También expone la especificación OpenAPI en JSON:

| Servicio | Swagger UI local | Swagger UI desplegado | OpenAPI JSON |
|---|---|---|---|
| Autenticación | http://localhost:3001/api-docs | https://administracion-personas.onrender.com/api-docs | `/api-docs.json` |
| Gestión | http://localhost:3000/api-docs | https://administracion-personas-1.onrender.com/api-docs | `/api-docs.json` |
| Reportes | http://localhost:3002/api-docs | https://administracion-personas-reportes.onrender.com/api-docs | `/api-docs.json` |

`/docs` redirige a `/api-docs/` en cada servicio.

Cómo probar una ruta protegida:

1. Abre el Swagger de autenticación y ejecuta `POST /api/auth/login` con `prueba@administracion.com` / `Clave123`.
2. Copia el valor de `token` (solo el texto que empieza con `eyJ...`).
3. Abre el Swagger de gestión o reportes, pulsa **Authorize** y pega **solo el token**. No escribas `Bearer` ni comillas: Swagger agrega el prefijo automáticamente.
4. Ejecuta cualquier ruta con **Try it out**.

> El backend tolera espacios, comillas y un `Bearer` repetido al pegar el token, pero la forma correcta sigue siendo pegar únicamente el JWT.

## Tabla de endpoints

Todas las respuestas de error usan el mismo formato: `{ "error": "mensaje", "detalles": [] }`.

### srv-autenticacion

| Método y ruta | Entrada | Resultado |
|---|---|---|
| `POST /api/auth/registro` | body: `correo, password, nombre` | 201 y envío de la verificación; 409 si el correo ya existe |
| `POST /api/auth/verificar` | body: `correo, codigo` | 200; 400 si es inválido, ya se usó o venció |
| `GET /api/auth/verificar?token=...` | query: `token` (enlace de 24 h) | 200; 400 si es inválido |
| `POST /api/auth/reenviar-verificacion` | body: `correo` | 200 (anula la verificación anterior) |
| `POST /api/auth/login` | body: `correo, password` | 200 con `{ token, cuenta }`; 401 credenciales; 403 sin verificar |
| `GET /api/auth/google` | — | Redirección a Google |
| `GET /api/auth/google/callback` | `?code&state` | Redirección a `APP_REDIRECT_URL` con `?codigo=...` |
| `GET /api/auth/oauth/resultado` | `?codigo` | 200 mostrando el código (ruta de prueba) |
| `POST /api/auth/oauth/token` | body: `codigo` | 200 con `{ token, cuenta }`; 401 si el código es inválido, se usó o venció |
| `GET /api/auth/perfil` | header: `Authorization: Bearer <token>` | 200 con los datos de la cuenta (sin datos sensibles) |

Reglas: contraseña mínimo 8 caracteres con mayúscula, minúscula y número; el correo incluye un código de 6 dígitos (vence en 15 minutos) y un enlace de verificación (vence en 24 horas), ambos de un solo uso y guardados como hash; máximo 5 intentos por código; el reenvío anula la verificación anterior; solo cuentas verificadas inician sesión; el correo de Google se vincula a la cuenta existente (si no estaba verificada se anula su contraseña).

### srv-gestion (todas exigen `Authorization: Bearer <token>`)

| Método y ruta | Descripción |
|---|---|
| `GET /api/usuarios` | Lista **todas** las personas (activas e inactivas), con su `estado` |
| `GET /api/usuarios/:id` | Detalle con teléfonos y perfiles sociales |
| `POST /api/usuarios` | Crea una persona (edad calculada en el servidor) |
| `PUT /api/usuarios/:id` | Actualiza datos personales (acepta actualización parcial) |
| `DELETE /api/usuarios/:id` | **Borrado lógico** (estado = 0) |
| `GET /api/usuarios/reporte-datos` | Datos consolidados (usado por srv-reportes) |
| `GET /api/telefonos` · `GET /api/telefonos/persona/:personaId` | Lista todos / por persona |
| `POST /api/telefonos` · `PUT /api/telefonos/:id` · `DELETE /api/telefonos/:id` | CRUD de teléfonos (tipos: `Celular`, `Fijo`, `Trabajo`, `Otro`) |
| `GET /api/redes-sociales` · `POST /api/redes-sociales` · `PUT /api/redes-sociales/:id` · `DELETE /api/redes-sociales/:id` | CRUD de redes (409 al eliminar si tiene perfiles) |
| `GET /api/perfiles-sociales` · `GET /api/perfiles-sociales/persona/:personaId` | Lista todos / por persona |
| `POST /api/perfiles-sociales` | Crea perfil (409 si ya existe en esa red) |
| `PUT /api/perfiles-sociales/:redSocialId/:personaId` · `DELETE ...` | Actualiza/elimina por llave compuesta |

Nota: los `PUT` aceptan actualización parcial. El servicio combina los campos enviados con los datos actuales y luego valida el objeto completo; también puede enviarse el cuerpo completo.

### srv-reportes

| Método y ruta | Descripción |
|---|---|
| `GET /api/reportes/personas` | PDF con todas las personas activas. Headers `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`. 401 sin token; 502/503 en JSON si gestión no responde |

El PDF incluye: título, fecha y hora de generación, correo de quien lo pidió, total de personas, y cada persona activa con nombre completo, fecha de nacimiento, edad, ciudad, sus teléfonos (número, tipo, activo) y sus perfiles sociales (red y dirección). Quien no tenga teléfonos o perfiles aparece con "Sin registros". Paginado con "Página X de Y".

## Tabla de patrones de diseño

| Patrón | Servicio | Archivo | Problema que resuelve y justificación |
|---|---|---|---|
| **Strategy** | srv-autenticacion | `src/services/oauth/estrategias.js` | Un método de ingreso externo (Google) con URLs e intercambio de tokens propios. Cada estrategia encapsula a su proveedor y el flujo de autenticación no cambia si se agrega otro. |
| **Factory Method** | srv-autenticacion | `src/services/oauth/estrategias.js` (`crearEstrategia`) | Crea la estrategia según el proveedor recibido en la ruta, sin que el controlador conozca las clases concretas. |
| **Adapter** | srv-autenticacion | `src/services/oauth/adapters.js` | El perfil de Google (openidconnect userinfo) se convierte a un formato interno común, de modo que el resto del flujo no depende del proveedor y se puede agregar otro sin tocar la lógica central. |
| **Observer** | srv-autenticacion | `src/services/eventos.js`, `src/services/verificacionService.js` | El evento "cuenta registrada" dispara el envío del correo de verificación; el registro solo publica el evento y el envío queda desacoplado (un oyente que falle no detiene el registro). |
| **Facade** | srv-reportes | `src/services/reporteFacade.js` | Un solo método `generarReporte()` esconde consultar a gestión, organizar los datos y dibujar el PDF; el controlador queda mínimo. |
| **Factory Method** | srv-reportes | `src/services/reportes/fabricaGeneradores.js` | Crea el generador del PDF según el tipo de reporte pedido, permitiendo agregar nuevos reportes sin cambiar el código que decide cuál usar. |
| **Decorator** | srv-reportes | `src/services/gestionClient.js` (`conReintentos`) | Agrega reintentos con espera a la llamada HTTPS hacia gestión de personal, envolviéndola sin modificar su código. |
| **Repository** | srv-gestion, srv-autenticacion | `src/repositories/*.js` | Aísla todo el SQL (PostgreSQL, plantillas con parámetros) detrás de repositorios; los services no conocen SQL y las consultas pueden probarse o cambiar sin tocar la lógica de negocio. |
| **Singleton** | srv-gestion, srv-autenticacion | `src/config/database.js` | Una única instancia del pool de conexiones a PostgreSQL, compartida por todo el servicio. |

> Nota: no cuentan como patrones los que ya trae Express (el enrutador ni `app.use`).

## Scripts SQL

En `parametrization/` de la rama `main`:

- `01_schema_authentication.sql`: esquema `authentication` (cuenta, identidad_oauth, codigo_verificacion, oauth_state, codigo_oauth).
- `02_schema_personal_management.sql`: esquema `personal_management` (persona, telefono, red_social, perfil_social) con datos de ejemplo ficticios.

Ejecútalos en el **SQL Editor** de Supabase. No se crean tablas en `public` (la Data API de Supabase podría exponerlas). Cada servicio usa solo su esquema.

## Despliegue paso a paso

### Render (Web Service por microservicio)

1. New → Web Service → conecta el repositorio.
2. En **Branch** elige la rama del servicio (ej. `srv-gestion`).
3. Build command: `npm install` · Start command: `npm start`.
4. En **Environment** agrega las variables de entorno del `.env.example` con tus credenciales reales (Render inyecta `PORT`). En reportes incluye `GESTION_URL=https://administracion-personas-1.onrender.com` y el mismo `JWT_SECRET` de autenticación.
5. Repite para `srv-autenticacion` y `srv-reportes`.

> El plan gratuito suspende el servicio tras 15 minutos sin tráfico y tarda ~1 minuto en volver; entra a cada dirección antes de la revisión.

### Vercel (un proyecto por microservicio)

1. Add New → Project → importa el repositorio.
2. En **Settings → Environments → Production → Branch Tracking** selecciona la rama del servicio.
3. Framework preset: **Other**. Build: `npm install` · Start: `npm start` (o configura `vercel.json` con `@vercel/node`).
4. Variables de entorno en **Settings → Environment Variables**. Para el pooler en modo transaction usa puerto `6543` y agrega `?pgbouncer=true` a `DATABASE_URL` (el código ya usa `prepare: false`).
5. Entrega el **dominio de producción** de cada proyecto (las URLs de vista previa pueden pedir inicio de sesión en Vercel).

### Conexión a Supabase

- Usa el **pooler** (ventana Connect): la conexión directa del plan gratuito es solo IPv6.
- Copia el host y el usuario `postgres.[ref-del-proyecto]`; conexión cifrada (SSL, `DB_SSL=true`).
- Render: modo session, puerto 5432 · Vercel: modo transaction, puerto 6543.
- El plan gratuito pausa un proyecto tras una semana de inactividad: actívalo antes de la revisión.

## Despliegue del frontend (Expo Web)

El frontend es una app **Expo / React Native Web**. Se publica como sitio estático: se compila con `npm run build:web` y se sirve la carpeta `dist`. La guía detallada está en **[`Frontend/DEPLOY.md`](Frontend/DEPLOY.md)**.

### Render Static Site (recomendado)

1. **New → Static Site** y conecta el repositorio.
2. Configura:
   - **Name:** `administracion-personas-frontend`
   - **Branch:** `main`
   - **Root Directory:** `Frontend`
   - **Build Command:** `npm ci && npm run build:web`
   - **Publish Directory:** `dist`
3. No hacen falta variables de entorno: el build de producción ya apunta a los tres servicios de Render. Si cambias de dominio, define `EXPO_PUBLIC_API_AUTH_URL_PROD`, `EXPO_PUBLIC_API_GESTION_URL_PROD` y `EXPO_PUBLIC_API_REPORTES_URL_PROD`, o edita `Frontend/src/config.js`.
4. En **Redirects/Rewrites** agrega `/*` → `/index.html` con acción **Rewrite** (necesario para las rutas de Expo Router).
5. Si el build falla por la versión de Node, define `NODE_VERSION=20.19.0`.

La URL esperada es `https://administracion-personas-frontend.onrender.com`. Si Render asigna otra, úsala en el paso de CORS.

### CORS en los tres servicios

El navegador bloquea las peticiones si el origen del frontend no está permitido. El código de los tres servicios ya incluye por defecto estos orígenes:

```
http://localhost:5500,http://localhost:8000,http://localhost:8081,http://localhost:19006,https://administracion-personas-frontend.onrender.com
```

Si publicás el frontend con otro dominio (Vercel, Netlify, dominio propio o un nombre distinto en Render), actualiza `CORS_ORIGIN` en **Environment** de `administracion-personas`, `administracion-personas-1` y `administracion-personas-reportes`, guarda y espera el redeploy. Para una demo se puede usar `CORS_ORIGIN=*`, pero lo recomendable es limitarlo a los orígenes reales.

### Alternativas

- **Vercel:** Root Directory `Frontend`, Build `npm run build:web`, Output `dist`; `Frontend/vercel.json` ya incluye el rewrite.
- **Netlify:** Base `Frontend`, Build `npm run build:web`, Publish `dist`; `Frontend/public/_redirects` ya contiene el rewrite.
- En cualquier plataforma, agrega el dominio publicado a `CORS_ORIGIN` de los tres servicios.

### Verificación del frontend publicado

1. Abre la URL y confirma que carga el login.
2. Ingresa con `prueba@administracion.com` / `Clave123`.
3. Consulta personas, teléfonos y redes; crea un registro de prueba.
4. Descarga el reporte PDF.
5. Si hay error de CORS, revisa `CORS_ORIGIN`; si el PDF da 503, abre primero la URL de gestión y reintenta.

## Colección Postman

En `postman/` de esta rama está la colección exportada (`Administracion_Personas.postman_collection.json`), con variables de colección ya apuntando a los despliegues (`base_auth`, `base_gestion`, `base_reportes`) y la variable `token`. Incluye casos correctos y de error (401, 400, 404, 409).

La colección trae `correo=prueba@administracion.com` y `password=Clave123`. El request **Login (correcto)** guarda el token automáticamente en `{{token}}`; no lo copies a mano. Si el login falla, el script limpia el token anterior para que no quede un token vencido.

Flujo de prueba sugerido:

1. Ejecuta `Login (correcto)`. El token queda guardado en `{{token}}`; si vas a usar una cuenta nueva, primero `Registro` → `Verificar`.
2. Con el token: lista, crea y actualiza personas, teléfonos, redes y perfiles; prueba los errores 400/404/409.
3. `Reporte de personas` → *Send and Download* para guardar el PDF.

> Si un request protegido se ejecuta sin token, la colección se detiene con el mensaje **“Falta el token. Ejecuta primero Login (correcto)”** en lugar de enviar un token viejo.

## Evidencias

Las capturas están en `docs/evidencias/` (también en `Backend/docs/evidencias/`): despliegue de cada servicio con su rama, correo de verificación recibido, ingreso con Google, una operación de cada recurso, errores controlados y el reporte descargado. El PDF de ejemplo generado por el sistema está en `docs/reporte_ejemplo.pdf`.

## Verificación realizada

El **2026-12-06** se verificó la documentación Swagger y el acceso desde el frontend:

- Swagger UI responde 200 en los tres servicios y el JSON OpenAPI declara 10 rutas (autenticación), 12 (gestión) y 2 (reportes).
- `GET /docs` redirige a `/api-docs/` en los tres servicios.
- CORS devuelve `access-control-allow-origin: http://localhost:8081` aunque `CORS_ORIGIN` no incluya ese origen (los orígenes web por defecto se conservan).
- Login en el navegador con `prueba@administracion.com` / `Clave123`: la app navega a las pestañas y muestra las 3 personas activas.
- Descarga del reporte desde la pestaña **Reporte**: «Reporte descargado correctamente».

El **2026-12-05** se probaron los tres servicios en local y desplegados contra la base de datos de Supabase:

**Local (57 comprobaciones, todas correctas):**

- Autenticación: registro, correo con código (EmailJS), 5 intentos fallidos y bloqueo, reenvío, verificación por código, verificación por enlace de 24 h, login, perfil con y sin token, clave incorrecta.
- Gestión: listado y detalle de personas, creación, actualización parcial (`PUT`), fecha futura rechazada, borrado lógico, teléfonos (tipo `Otro`), redes y perfiles, errores 400/401/404/409.
- Reportes: PDF con token y 401 sin token; el PDF se genera desde los datos que reportes pide a gestión por HTTPS.

**Desplegado en Render:**

- Autenticación: login 200, perfil 200, sin token 401, Google 302 y Facebook 404.
- Gestión: listar 200, crear 201, `PUT` parcial 200, teléfono `Otro` 201, `Otros` 400, red duplicada 409, perfiles y borrado lógico correctos.
- Reportes: PDF 200 (`application/pdf`) y 401 sin token. El `503` inicial se resolvió con `GESTION_URL` y su respaldo automático.

Facebook se eliminó del código, del frontend, de los scripts SQL y de la documentación.

## Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| `401 Token no proporcionado` | Falta el header `Authorization` o se envió `Bearer` sin token | Envía `Authorization: Bearer <token>` |
| `401 Token invalido` | Token vencido, token viejo de Postman o `JWT_SECRET` distinto entre servicios | Vuelve a ejecutar `Login (correcto)` y usa el token nuevo; si persiste, usa la misma clave en autenticación, gestión y reportes |
| `401 Token invalido` al pegar en Swagger | Se pegó el token con `Bearer` o con comillas | Pega solo el JWT; Swagger agrega `Bearer` automáticamente |
| Postman usa un token viejo | El login se ejecutó con el correo de ejemplo que no existe | Usa `prueba@administracion.com` / `Clave123`; la colección ya trae esas credenciales y limpia el token si el login falla |
| `503 El servicio de gestion de personal no responde` | Reportes no encuentra gestión o el servicio está dormido | Configura `GESTION_URL`, abre primero la URL de gestión y reintenta |
| `503 No fue posible enviar el correo` | Credenciales EmailJS o peticiones de servidor desactivadas | Revisa `EMAILJS_*` y **Account → Security** |
| Error de CORS en la app o en el frontend web | Origen no permitido | Agrega la URL de la app/sitio en `CORS_ORIGIN` de los tres servicios |
| El sitio web carga pero las peticiones fallan | Faltó el rewrite o CORS | Agrega `/*` → `/index.html` (Rewrite) y revisa `CORS_ORIGIN` |
| Build de Render falla por Node | Versión incompatible | Define `NODE_VERSION=20.19.0` en el sitio estático |
| No conecta a Supabase | Se usó la conexión directa (IPv6) | Usa el pooler y `DB_SSL=true` |
| Primer request tarda ~1 minuto | Plan gratuito de Render suspendido | Espera el arranque y vuelve a intentar |

## Integración con React Native

- Respuestas en JSON (excepto el PDF y las redirecciones de OAuth).
- Sesión por encabezado `Authorization: Bearer <token>` (sin cookies).
- Mismo formato de error en los tres servicios.
- Direcciones configurables por variables de entorno. En web, `APP_REDIRECT_URL` apunta al frontend y este canjea el `codigo` por el JWT; en móvil se usa un enlace profundo (ej. `miapp://auth`).
- La misma app corre en **web** (`expo start --web` / `npm run build:web`) y en Android/iOS. En web, el sitio debe permitir el origen en `CORS_ORIGIN` y el hosting necesita el rewrite a `index.html`.
