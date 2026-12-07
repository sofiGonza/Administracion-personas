// Especificación OpenAPI 3.0 del microservicio de reportes.
// Se publica en /api-docs (Swagger UI) y /api-docs.json (JSON).
const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Administración Personas — Reportes',
    version: '1.0.0',
    description:
      'Genera el reporte PDF del personal consultando a srv-gestion por HTTPS. No tiene base de datos propia y exige el JWT emitido por srv-autenticacion. Para autorizar: obtén el token en el Swagger de autenticación (POST /api/auth/login con prueba@administracion.com / Clave123), pulsa Authorize y pega SOLO el token; Swagger agrega el prefijo Bearer automáticamente.'
  },
  servers: [{ url: '/', description: 'Este mismo servicio (local o Render)' }],
  tags: [
    { name: 'Salud', description: 'Estado del servicio' },
    { name: 'Reportes', description: 'Generación de documentos PDF' }
  ],
  paths: {
    '/': {
      get: {
        tags: ['Salud'],
        summary: 'Estado del servicio',
        responses: {
          200: {
            description: 'Servicio activo',
            content: {
              'application/json': {
                example: {
                  servicio: 'srv-reportes',
                  mensaje: 'Microservicio de reportes funcionando correctamente'
                }
              }
            }
          }
        }
      }
    },
    '/api/reportes/personas': {
      get: {
        tags: ['Reportes'],
        summary: 'Descargar el reporte PDF de personas',
        description:
          'Consulta a srv-gestion y devuelve un PDF completo. Requiere el encabezado Authorization: Bearer <token>.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Reporte PDF',
            content: {
              'application/pdf': {
                schema: { type: 'string', format: 'binary' }
              }
            }
          },
          401: {
            description: 'Token no proporcionado, inválido o expirado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
                example: { error: 'Token no proporcionado', detalles: [] }
              }
            }
          },
          503: {
            description: 'srv-gestion no respondió o devolvió un error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
                example: {
                  error: 'No fue posible obtener los datos para el reporte',
                  detalles: []
                }
              }
            }
          }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'Pega solo el JWT devuelto por srv-autenticacion (POST /api/auth/login). Swagger agrega el prefijo Bearer automáticamente; no lo escribas dos veces.'
      }
    },
    schemas: {
      Error: {
        type: 'object',
        required: ['error', 'detalles'],
        properties: {
          error: { type: 'string', example: 'Mensaje de error' },
          detalles: { type: 'array', items: { type: 'string' }, example: [] }
        }
      }
    }
  }
};

module.exports = openapi;
