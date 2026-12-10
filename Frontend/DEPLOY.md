# Cómo desplegar el frontend (Expo Web)

La app es **Expo / React Native Web**. Para publicarla se genera un sitio estático
con `npm run build:web`; la carpeta publicada es `dist`.

El código ya queda preparado así:

- En **desarrollo** (`expo start`) usa las URLs locales de `Frontend/.env`.
- En **producción** (`npm run build:web`) usa automáticamente las URLs desplegadas
  de Render, definidas en `src/config.js` (`URLS_DESPLEGADAS`).
- Las rutas internas de Expo Router se resuelven en el navegador, por lo que el
  hosting necesita la regla **rewrite** `/*` → `/index.html`.

## Opción recomendada: Render Static Site

1. En Render: **New → Static Site** y conecta el repositorio.
2. Configura:
   - **Name:** `administracion-personas-frontend`
   - **Branch:** `main`
   - **Root Directory:** `Frontend`
   - **Build Command:** `npm ci && npm run build:web`
   - **Publish Directory:** `dist`
3. No hace falta definir variables de entorno: el build de producción ya apunta a
   los tres servicios de Render. Si quieres cambiar el dominio sin editar código,
   agrega `EXPO_PUBLIC_API_AUTH_URL_PROD`, `EXPO_PUBLIC_API_GESTION_URL_PROD` y
   `EXPO_PUBLIC_API_REPORTES_URL_PROD`.
4. **Obligatorio:** abre la pestaña **Redirects/Rewrites** del sitio y agrega:
   - **Source Path:** `/*`
   - **Destination Path:** `/index.html`
   - **Action:** `Rewrite`

   > Render **no lee** `public/_redirects` (ese archivo solo lo usa Netlify).
   > Sin esta regla, `/login`, `/personas` y las demás rutas internas devuelven
   > **404** al abrirlas o al recargar. La portada `/` sí funciona porque sirve
   > `index.html` directamente.
5. (Opcional) En **Environment** define `NODE_VERSION=20.19.0` si Render usa una
   versión de Node incompatible.

La URL pública esperada es:

```
https://administracion-personas-frontend.onrender.com
```

Si Render asigna otro dominio, actualízalo en el paso de CORS y, si cambias los
servicios, en `Frontend/src/config.js`.

## Ingreso con Google

El botón **Continuar con Google** abre la selección de cuenta y, al elegir una,
regresa a la app con un código de un solo uso. Funciona igual en la web y en el
APK:

- **Web:** el backend redirige a `APP_REDIRECT_URL` (el frontend) con `?codigo=...`
  y la app lo canjea por el JWT.
- **APK:** el frontend pide `?redirect=miapp://login`; el backend solo acepta ese
  valor exacto (lista blanca, sin redirect abierto) y devuelve el código al
  enlace profundo de la app, que también lo canjea por el JWT.

Para que funcione en producción:

1. En el servicio **autenticación** de Render define:
   `APP_REDIRECT_URL=https://administracion-personas-frontend.onrender.com`
   (opcional `APP_REDIRECT_URL_NATIVE=miapp://login`; es el valor por defecto).
2. En Google Cloud Console, la **redirect URI** sigue siendo la del backend:
   `https://administracion-personas.onrender.com/api/auth/google/callback`
3. El frontend canjea el código en `POST /api/auth/oauth/token` y entra a las
   pestañas automáticamente.

En local, `APP_REDIRECT_URL=http://localhost:8081` y la redirect URI de Google es
`http://localhost:3001/api/auth/google/callback`.

## CORS en los tres microservicios

El navegador exige que autenticación, gestión y reportes permitan el origen del
frontend. El código de los tres servicios ya incluye por defecto estos orígenes:

```
http://localhost:5500,http://localhost:8000,http://localhost:8081,http://localhost:19006,https://administracion-personas-frontend.onrender.com
```

Por eso, si usás el nombre de sitio indicado arriba, **no hace falta configurar
nada** en el panel de Render. Si publicás el frontend en otro dominio (Vercel,
Netlify, un dominio propio o un nombre distinto en Render), entra a **Environment**
de cada uno de estos servicios y actualiza `CORS_ORIGIN`:

- `administracion-personas` (autenticación)
- `administracion-personas-1` (gestión)
- `administracion-personas-reportes` (reportes)

```
CORS_ORIGIN=http://localhost:5500,http://localhost:8000,http://localhost:8081,http://localhost:19006,https://TU-DOMINIO-DEL-FRONTEND
```

Guarda cada servicio y espera el redeploy. Para una demo rápida también se puede
usar `CORS_ORIGIN=*`, pero lo recomendable es dejar solo los orígenes reales.

> Sin este paso el sitio carga, pero el login y las consultas fallan con un error
> de CORS en la consola del navegador.

## Opción alternativa: Vercel

1. **Add New → Project** e importa el repositorio.
2. **Root Directory:** `Frontend`.
3. Framework Preset: **Other**.
4. Build Command: `npm run build:web`.
5. Output Directory: `dist`.
6. El archivo `Frontend/vercel.json` ya incluye la regla de rewrite a `index.html`.
7. Agrega el dominio de Vercel a `CORS_ORIGIN` de los tres servicios, igual que en
   la opción de Render.

## Opción alternativa: Netlify

1. **Add new site → Import an existing project**.
2. Base directory: `Frontend`.
3. Build command: `npm run build:web`.
4. Publish directory: `dist`.
5. El archivo `Frontend/public/_redirects` ya contiene `/* /index.html 200`.
6. Agrega el dominio de Netlify a `CORS_ORIGIN` de los tres servicios.

## Verificación después de desplegar

1. Abre la URL del frontend y comprueba que carga la pantalla de login.
2. Ingresa con `prueba@administracion.com` / `Clave123` (cuenta verificada): debe
   entrar a las pestañas, no quedarse en el login. Prueba también **Continuar con
   Google**: debe mostrar la selección de cuenta y entrar a las pestañas al elegirla.
3. Verifica que el inicio muestre el resumen de personas.
4. Entra a **Personas**, **Teléfonos** y **Redes**; crea o consulta un registro.
5. Descarga el **reporte PDF** desde Inicio.
6. Revisa la documentación interactiva de cada servicio:
   - https://administracion-personas.onrender.com/api-docs
   - https://administracion-personas-1.onrender.com/api-docs
   - https://administracion-personas-reportes.onrender.com/api-docs
6. Si algo falla, abre la consola del navegador:
   - Error de CORS → revisa `CORS_ORIGIN` en los tres servicios.
   - 401 → el token expiró; vuelve a iniciar sesión.
   - 503 en el PDF → abre primero la URL de gestión y reintenta.

## APK para Android

El repositorio incluye el workflow `.github/workflows/build-android-apk.yml`.
Cada vez que se hace `push` a `main` con cambios en `Frontend/`, GitHub compila
el APK en la nube (no hace falta Android Studio, Java ni cuenta de Expo) y lo
publica como descarga directa.

- Descarga del APK:
  https://github.com/sofiGonza/Administracion-personas/releases/download/apk-latest/app-release.apk
- Historial de compilaciones:
  https://github.com/sofiGonza/Administracion-personas/actions/workflows/build-android-apk.yml

Para instalarlo en el teléfono: abre el enlace desde el celular, descarga
`app-release.apk` y permite "instalar apps de origen desconocido" cuando Android
lo pregunte.

Notas:

- El APK usa las URLs de Render automáticamente; no depende del `.env` local.
- Está firmado con la clave de depuración de Android, así que sirve para uso
  interno o pruebas, no para publicarlo en Google Play.
- En el APK funcionan tanto el ingreso con **correo y contraseña** como el botón
  de **Google**: el navegador interno vuelve al enlace `miapp://login` con el
  código de un solo uso y la app entra a las pestañas sin salir de ella.
- Para compilar manualmente sin GitHub, se puede usar EAS Build con
  `npm run build:apk` (requiere una cuenta gratuita de Expo).

## Nota sobre Google

El botón **Continuar con Google** inicia el flujo OAuth del backend. El backend
devuelve un código de un solo uso a la web (`APP_REDIRECT_URL`) o al enlace
profundo del APK (`APP_REDIRECT_URL_NATIVE=miapp://login`), y cada cliente lo
canjea por el JWT. El ingreso con correo y contraseña funciona sin configuración
adicional.
