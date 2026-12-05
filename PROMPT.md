# PROMPT.md — Prompts y registro del trabajo

Este archivo deja constancia del objetivo, de las instrucciones que guiaron el trabajo y de lo que se implementó. Sirve como bitácora reproducible para la entrega y para retomar el proyecto.

## 1. Prompt original (objetivo)

> Se necesita completar y dejar **100 % funcional** el backend de **Administración Personas** con arquitectura de microservicios en Node.js + Express, dividido en tres ramas: `srv-autenticacion` (puerto 3001), `srv-gestion` (puerto 3000) y `srv-reportes` (puerto 3002). La rama `main` contiene documentación, scripts SQL, Postman, frontend y evidencias; cada rama de servicio debe tener su propio `package.json`, `.env.example`, `.gitignore` y `src/`.
>
> Requisitos principales:
>
> - Autenticación con correo/contraseña y verificación por correo usando EmailJS **desde el backend**.
> - OAuth 2.0 con Google como único proveedor social (retirar Facebook).
> - JWT compartido entre los tres servicios mediante `JWT_SECRET`.
> - Gestión de personas, teléfonos, redes sociales y perfiles sociales con validaciones de negocio.
> - Reportes en PDF que consulten a gestión por HTTPS reenviando el JWT.
> - PostgreSQL en Supabase con los esquemas `authentication` y `personal_management`.
> - Errores uniformes `{ "error": "mensaje", "detalles": [] }`.
> - Tipos de teléfono permitidos: `Celular`, `Fijo`, `Trabajo`, `Otro`.
> - README completo con endpoints, patrones, variables de entorno, instalación local y despliegue.
> - No hacer commits hasta que todo esté verificado; dejar el repositorio limpio y sin credenciales.

## 2. Prompt de lo que se trabajó

> **Trabajo realizado:** se completó y verificó el backend de Administración Personas en local y en Render. Se corrigieron errores reales detectados con pruebas integrales, se limpió la base de datos y se actualizó toda la documentación.
>
> **Autenticación (`srv-autenticacion`):**
>
> - Registro con correo verificado y contraseña hasheada.
> - Verificación con código de 6 dígitos (15 minutos) y enlace de 24 horas; ambos de un solo uso y guardados como hash SHA-256.
> - Conteo atómico de intentos fallidos, máximo 5, bloqueo y reenvío que invalida la verificación anterior.
> - Inicio de sesión solo para cuentas verificadas; mismo mensaje para correo inexistente o contraseña incorrecta.
> - Envío de correos con `@emailjs/nodejs` desde el backend, incluyendo la variable opcional `enlace`.
> - OAuth 2.0 con Google (Strategy, Factory Method y Adapter) y vinculación de identidad por correo.
> - Eliminación total de Facebook del código, configuración, frontend, SQL, Postman y documentación.
>
> **Gestión (`srv-gestion`):**
>
> - CRUD de personas, teléfonos, redes sociales y perfiles sociales por capas.
> - `PUT` con actualización parcial: se combina el cuerpo recibido con los datos actuales y luego se valida el objeto completo.
> - Validaciones: fechas futuras rechazadas, IDs numéricos, URLs válidas, límites de longitud y campos obligatorios.
> - Borrado lógico de personas (`estado = 0`) y exclusión de los listados.
> - Tipo de teléfono `Otro` en código, base de datos y frontend.
> - Respuestas 409 para redes sociales duplicadas y perfiles repetidos; 409 al eliminar una red con perfiles.
> - Corrección de la serialización de `fecha_nacimiento` y de la comparación de IDs de ruta (texto) contra IDs numéricos.
>
> **Reportes (`srv-reportes`):**
>
> - PDF con `pdfkit` generado en memoria, con datos de personas activas, teléfonos, perfiles, totales, fecha y correo del solicitante.
> - Llamada HTTPS a gestión reenviando el JWT, con reintentos y tiempo máximo configurable.
> - `GESTION_URL` configurable y respaldo automático a la URL pública de Render; en local usa `http://localhost:3000`.
>
> **Base de datos (Supabase):**
>
> - Esquemas `authentication` y `personal_management` alineados con el código.
> - Restricción `UNIQUE(nombre)` en `red_social`.
> - `CHECK` de tipos de teléfono (`Celular`, `Fijo`, `Trabajo`, `Otro`) y de proveedores OAuth (`google`).
> - Eliminación de filas duplicadas y de datos de prueba QA.
>
> **Frontend (Expo / React Native):**
>
> - Pantalla de login sin Facebook.
> - Catálogo de teléfonos con el tipo `Otro`.
> - Consumo de las tres APIs mediante variables `EXPO_PUBLIC_*`.
> - Configuración separada para desarrollo y producción en `src/config.js`: `expo start` usa las URLs locales y `npm run build:web` usa automáticamente las URLs desplegadas de Render.
> - Build web estático (`npm run build:web`) y configuración de hosting en `Frontend/DEPLOY.md`, `vercel.json` y `public/_redirects`.
> - Sitio estático listo para Render (Root Directory `Frontend`, build `npm ci && npm run build:web`, publish `dist`, rewrite `/*` → `/index.html`).
>
> **Documentación y evidencias:**
>
> - README ampliado con estado, estructura, inicio rápido, endpoints, patrones, despliegue del backend y del frontend, verificación y solución de problemas.
> - `PROMPT.md` con el objetivo y el registro del trabajo.
> - `Frontend/DEPLOY.md` con los pasos de publicación y el ajuste de CORS.
> - Colección Postman con URLs reales de Render y sin Facebook.
> - Scripts SQL actualizados y capturas de evidencia en `docs/evidencias/`.
>
> **Verificación:** 57 comprobaciones integrales en local y pruebas contra los tres servicios desplegados en Render; todas correctas. El PDF desplegado responde `200 application/pdf` y sin token responde `401`.

## 3. Cambios por servicio

| Rama | Archivos principales | Cambios |
|---|---|---|
| `srv-autenticacion` | `verificacionService.js`, `codigoVerificacionRepository.js`, `emailService.js`, `oauth/*`, `authController.js`, `environment.js` | Código + enlace, intentos, reenvío, EmailJS con `enlace`, Google OAuth y retiro de Facebook |
| `srv-gestion` | `personaService.js`, `personaRepository.js`, `perfilSocialService.js`, `routes/*`, `constants.js` | `PUT` parcial, borrado lógico, fecha como texto, IDs numéricos, `Otro` y 409 |
| `srv-reportes` | `environment.js` | `GESTION_URL` configurable con respaldo para Render y timeout |
| `main` | `README.md`, `PROMPT.md`, `Frontend/*`, `parametrization/*`, `postman/*`, `docs/*` | Documentación, frontend, SQL, Postman y evidencias |
| Supabase | Esquemas `authentication` y `personal_management` | Restricciones, limpieza y datos alineados |

## 4. Verificación reproducible

```bash
# 1. Tener los tres servicios en local (3000, 3001, 3002)
# 2. Ejecutar las pruebas integrales desde un worktree con dependencias instaladas
node pruebas-integrales.js

# 3. Comprobar producción
curl https://administracion-personas.onrender.com/
curl https://administracion-personas-1.onrender.com/
curl https://administracion-personas-reportes.onrender.com/

# 4. Compilar el frontend web (genera Frontend/dist)
cd Frontend
npm run build:web
```

Resultado esperado: `GET /` responde 200 en los tres servicios; las pruebas integrales terminan con **TODAS LAS PRUEBAS PASARON**; el reporte desplegado responde `200` con `application/pdf` usando un token válido y `401` sin token; el build web termina con `Exported: dist` y el bundle apunta a las URLs de Render.

## 5. Despliegue del frontend

El frontend se publica como **sitio estático** en Render:

- **Root Directory:** `Frontend`
- **Build Command:** `npm ci && npm run build:web`
- **Publish Directory:** `dist`
- **Rewrite:** `/*` → `/index.html` (acción Rewrite)

En desarrollo, `expo start` usa `Frontend/.env` con las URLs locales. En producción, `src/config.js` usa automáticamente las URLs de Render. El código de los tres microservicios ya permite por defecto el dominio `https://administracion-personas-frontend.onrender.com` y los puertos web locales; si se publica en otro dominio, se ajusta `CORS_ORIGIN`. La guía completa está en `Frontend/DEPLOY.md`.

## 6. Notas

- Las credenciales reales viven solo en los archivos `.env` locales y en el panel de Render; **no** se incluyen en el repositorio.
- Los scripts temporales de prueba se eliminaron antes del commit final.
- Facebook se retiró por completo; el único proveedor social es Google.
- El plan gratuito de Render suspende los servicios tras un periodo de inactividad; el primer request puede tardar alrededor de un minuto.
