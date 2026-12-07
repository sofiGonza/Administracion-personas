// Especificación OpenAPI 3.0 del microservicio de gestión de personal.
// Se publica en /api-docs (Swagger UI) y /api-docs.json (JSON).
const bearer = [{ bearerAuth: [] }];

const error400 = {
  description: 'Datos inválidos',
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' },
      example: { error: 'Datos invalidos', detalles: ['El campo primerNombre es obligatorio'] }
    }
  }
};

const error401 = {
  description: 'No autenticado o token inválido',
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' },
      example: { error: 'Token no proporcionado', detalles: [] }
    }
  }
};

const error404 = {
  description: 'Recurso no encontrado',
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' },
      example: { error: 'Persona no encontrada', detalles: [] }
    }
  }
};

const error409 = {
  description: 'Conflicto (duplicado o referencia en uso)',
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' },
      example: { error: 'La red social ya existe', detalles: [] }
    }
  }
};

const idParam = (nombre, descripcion) => ({
  name: nombre,
  in: 'path',
  required: true,
  description: descripcion,
  schema: { type: 'integer', minimum: 1 }
});

const jsonBody = schemaRef => ({
  required: true,
  content: {
    'application/json': {
      schema: { $ref: schemaRef }
    }
  }
});

const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Administración Personas — Gestión de personal',
    version: '1.0.0',
    description:
      'CRUD de personas, teléfonos, redes sociales y perfiles sociales. Todas las rutas /api/* requieren el JWT emitido por srv-autenticacion. Para autorizar: obtén el token en el Swagger de autenticación (POST /api/auth/login con prueba@administracion.com / Clave123), pulsa Authorize y pega SOLO el token; Swagger agrega el prefijo Bearer automáticamente.'
  },
  servers: [{ url: '/', description: 'Este mismo servicio (local o Render)' }],
  tags: [
    { name: 'Salud', description: 'Estado del servicio' },
    { name: 'Personas', description: 'Recurso /api/usuarios' },
    { name: 'Teléfonos', description: 'Recurso /api/telefonos' },
    { name: 'Redes sociales', description: 'Recurso /api/redes-sociales' },
    { name: 'Perfiles sociales', description: 'Recurso /api/perfiles-sociales' }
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
                  servicio: 'srv-gestion',
                  mensaje: 'Microservicio de gestion de personal funcionando correctamente'
                }
              }
            }
          }
        }
      }
    },

    '/api/usuarios': {
      get: {
        tags: ['Personas'],
        summary: 'Listar personas (activas e inactivas)',
        description:
          'Devuelve todas las personas. Las desactivadas se conservan por borrado lógico y llegan con estado 0.',
        security: bearer,
        responses: {
          200: {
            description: 'Personas activas e inactivas (vista resumen)',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Persona' } }
              }
            }
          },
          401: error401
        }
      },
      post: {
        tags: ['Personas'],
        summary: 'Crear una persona',
        security: bearer,
        requestBody: jsonBody('#/components/schemas/PersonaInput'),
        responses: {
          201: {
            description: 'Persona creada',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Persona' } }
            }
          },
          400: error400,
          401: error401
        }
      }
    },
    '/api/usuarios/reporte-datos': {
      get: {
        tags: ['Personas'],
        summary: 'Datos consolidados para srv-reportes',
        security: bearer,
        responses: {
          200: {
            description: 'Personas activas con teléfonos y perfiles',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ReporteDatos' } }
            }
          },
          401: error401
        }
      }
    },
    '/api/usuarios/{id}': {
      get: {
        tags: ['Personas'],
        summary: 'Obtener el detalle de una persona',
        security: bearer,
        parameters: [idParam('id', 'Id de la persona')],
        responses: {
          200: {
            description: 'Persona con teléfonos y perfiles',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Persona' } }
            }
          },
          401: error401,
          404: error404
        }
      },
      put: {
        tags: ['Personas'],
        summary: 'Actualizar una persona (parcial)',
        description: 'Los campos ausentes conservan su valor actual.',
        security: bearer,
        parameters: [idParam('id', 'Id de la persona')],
        requestBody: jsonBody('#/components/schemas/PersonaUpdateInput'),
        responses: {
          200: {
            description: 'Persona actualizada',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Persona' } }
            }
          },
          400: error400,
          401: error401,
          404: error404
        }
      },
      delete: {
        tags: ['Personas'],
        summary: 'Desactivar una persona (borrado lógico)',
        security: bearer,
        parameters: [idParam('id', 'Id de la persona')],
        responses: {
          200: {
            description: 'Persona desactivada',
            content: {
              'application/json': {
                example: { mensaje: 'Persona desactivada correctamente' }
              }
            }
          },
          401: error401,
          404: error404
        }
      }
    },

    '/api/telefonos': {
      get: {
        tags: ['Teléfonos'],
        summary: 'Listar teléfonos',
        security: bearer,
        responses: {
          200: {
            description: 'Todos los teléfonos',
            content: {
              'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Telefono' } } }
            }
          },
          401: error401
        }
      },
      post: {
        tags: ['Teléfonos'],
        summary: 'Crear un teléfono',
        security: bearer,
        requestBody: jsonBody('#/components/schemas/TelefonoInput'),
        responses: {
          201: {
            description: 'Teléfono creado',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Telefono' } }
            }
          },
          400: error400,
          401: error401
        }
      }
    },
    '/api/telefonos/persona/{personaId}': {
      get: {
        tags: ['Teléfonos'],
        summary: 'Listar los teléfonos de una persona',
        security: bearer,
        parameters: [idParam('personaId', 'Id de la persona')],
        responses: {
          200: {
            description: 'Teléfonos de la persona',
            content: {
              'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Telefono' } } }
            }
          },
          401: error401,
          404: error404
        }
      }
    },
    '/api/telefonos/{id}': {
      put: {
        tags: ['Teléfonos'],
        summary: 'Actualizar un teléfono (parcial)',
        security: bearer,
        parameters: [idParam('id', 'Id del teléfono')],
        requestBody: jsonBody('#/components/schemas/TelefonoUpdateInput'),
        responses: {
          200: {
            description: 'Teléfono actualizado',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Telefono' } }
            }
          },
          400: error400,
          401: error401,
          404: error404
        }
      },
      delete: {
        tags: ['Teléfonos'],
        summary: 'Eliminar un teléfono',
        security: bearer,
        parameters: [idParam('id', 'Id del teléfono')],
        responses: {
          200: {
            description: 'Teléfono eliminado',
            content: {
              'application/json': { example: { mensaje: 'Telefono eliminado correctamente' } }
            }
          },
          401: error401,
          404: error404
        }
      }
    },

    '/api/redes-sociales': {
      get: {
        tags: ['Redes sociales'],
        summary: 'Listar redes sociales',
        security: bearer,
        responses: {
          200: {
            description: 'Catálogo de redes',
            content: {
              'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/RedSocial' } } }
            }
          },
          401: error401
        }
      },
      post: {
        tags: ['Redes sociales'],
        summary: 'Crear una red social',
        security: bearer,
        requestBody: jsonBody('#/components/schemas/RedSocialInput'),
        responses: {
          201: {
            description: 'Red social creada',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/RedSocial' } }
            }
          },
          400: error400,
          401: error401,
          409: error409
        }
      }
    },
    '/api/redes-sociales/{id}': {
      put: {
        tags: ['Redes sociales'],
        summary: 'Actualizar una red social (parcial)',
        security: bearer,
        parameters: [idParam('id', 'Id de la red social')],
        requestBody: jsonBody('#/components/schemas/RedSocialUpdateInput'),
        responses: {
          200: {
            description: 'Red social actualizada',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/RedSocial' } }
            }
          },
          400: error400,
          401: error401,
          404: error404,
          409: error409
        }
      },
      delete: {
        tags: ['Redes sociales'],
        summary: 'Eliminar una red social',
        security: bearer,
        parameters: [idParam('id', 'Id de la red social')],
        responses: {
          200: {
            description: 'Red social eliminada',
            content: {
              'application/json': { example: { mensaje: 'Red social eliminada correctamente' } }
            }
          },
          401: error401,
          404: error404,
          409: error409
        }
      }
    },

    '/api/perfiles-sociales': {
      get: {
        tags: ['Perfiles sociales'],
        summary: 'Listar perfiles sociales',
        security: bearer,
        responses: {
          200: {
            description: 'Todos los perfiles',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/PerfilSocial' } }
              }
            }
          },
          401: error401
        }
      },
      post: {
        tags: ['Perfiles sociales'],
        summary: 'Crear un perfil social',
        security: bearer,
        requestBody: jsonBody('#/components/schemas/PerfilSocialInput'),
        responses: {
          201: {
            description: 'Perfil social creado',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/PerfilSocial' } }
            }
          },
          400: error400,
          401: error401,
          409: error409
        }
      }
    },
    '/api/perfiles-sociales/persona/{personaId}': {
      get: {
        tags: ['Perfiles sociales'],
        summary: 'Listar los perfiles sociales de una persona',
        security: bearer,
        parameters: [idParam('personaId', 'Id de la persona')],
        responses: {
          200: {
            description: 'Perfiles de la persona',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/PerfilSocial' } }
              }
            }
          },
          401: error401,
          404: error404
        }
      }
    },
    '/api/perfiles-sociales/{redSocialId}/{personaId}': {
      put: {
        tags: ['Perfiles sociales'],
        summary: 'Actualizar la URL de un perfil social',
        security: bearer,
        parameters: [
          idParam('redSocialId', 'Id de la red social'),
          idParam('personaId', 'Id de la persona')
        ],
        requestBody: jsonBody('#/components/schemas/PerfilSocialUpdateInput'),
        responses: {
          200: {
            description: 'Perfil actualizado',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/PerfilSocial' } }
            }
          },
          400: error400,
          401: error401,
          404: error404
        }
      },
      delete: {
        tags: ['Perfiles sociales'],
        summary: 'Eliminar un perfil social',
        security: bearer,
        parameters: [
          idParam('redSocialId', 'Id de la red social'),
          idParam('personaId', 'Id de la persona')
        ],
        responses: {
          200: {
            description: 'Perfil eliminado',
            content: {
              'application/json': { example: { mensaje: 'Perfil social eliminado correctamente' } }
            }
          },
          401: error401,
          404: error404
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
      },
      PersonaInput: {
        type: 'object',
        required: ['primerNombre', 'primerApellido', 'fechaNacimiento', 'ciudadDomicilio'],
        properties: {
          primerNombre: { type: 'string', maxLength: 45, example: 'Laura' },
          segundoNombre: { type: 'string', maxLength: 45, example: 'Sofía', nullable: true },
          primerApellido: { type: 'string', maxLength: 45, example: 'Gómez' },
          segundoApellido: { type: 'string', maxLength: 45, example: 'Ríos', nullable: true },
          fechaNacimiento: { type: 'string', format: 'date', example: '1995-04-18' },
          ciudadDomicilio: { type: 'string', maxLength: 45, example: 'Medellín' }
        }
      },
      PersonaUpdateInput: {
        type: 'object',
        properties: {
          primerNombre: { type: 'string', maxLength: 45 },
          segundoNombre: { type: 'string', maxLength: 45, nullable: true },
          primerApellido: { type: 'string', maxLength: 45 },
          segundoApellido: { type: 'string', maxLength: 45, nullable: true },
          fechaNacimiento: { type: 'string', format: 'date' },
          ciudadDomicilio: { type: 'string', maxLength: 45 }
        }
      },
      Persona: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          primerNombre: { type: 'string' },
          segundoNombre: { type: 'string', nullable: true },
          primerApellido: { type: 'string' },
          segundoApellido: { type: 'string', nullable: true },
          nombreCompleto: { type: 'string', example: 'Laura Sofía Gómez Ríos' },
          fechaNacimiento: { type: 'string', format: 'date' },
          edad: { type: 'integer', example: 30 },
          ciudadDomicilio: { type: 'string' },
          estado: { type: 'integer', enum: [0, 1] },
          telefonos: { type: 'array', items: { $ref: '#/components/schemas/Telefono' } },
          perfilesSociales: { type: 'array', items: { $ref: '#/components/schemas/PerfilSocial' } }
        }
      },
      TelefonoInput: {
        type: 'object',
        required: ['numeroTelefono', 'tipoTelefono', 'personaId'],
        properties: {
          numeroTelefono: { type: 'string', example: '+573001234567' },
          tipoTelefono: { type: 'string', enum: ['Celular', 'Fijo', 'Trabajo', 'Otro'] },
          personaId: { type: 'integer', example: 1 },
          activo: { type: 'integer', enum: [0, 1], default: 1 }
        }
      },
      TelefonoUpdateInput: {
        type: 'object',
        properties: {
          numeroTelefono: { type: 'string' },
          tipoTelefono: { type: 'string', enum: ['Celular', 'Fijo', 'Trabajo', 'Otro'] },
          personaId: { type: 'integer' },
          activo: { type: 'integer', enum: [0, 1] }
        }
      },
      Telefono: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          numeroTelefono: { type: 'string', example: '+573001234567' },
          tipoTelefono: { type: 'string', enum: ['Celular', 'Fijo', 'Trabajo', 'Otro'] },
          personaId: { type: 'integer', example: 1 },
          activo: { type: 'integer', enum: [0, 1] }
        }
      },
      RedSocialInput: {
        type: 'object',
        required: ['nombre', 'url'],
        properties: {
          nombre: { type: 'string', maxLength: 45, example: 'LinkedIn' },
          url: { type: 'string', format: 'uri', maxLength: 255, example: 'https://www.linkedin.com' }
        }
      },
      RedSocialUpdateInput: {
        type: 'object',
        properties: {
          nombre: { type: 'string', maxLength: 45 },
          url: { type: 'string', format: 'uri', maxLength: 255 }
        }
      },
      RedSocial: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nombre: { type: 'string', example: 'LinkedIn' },
          url: { type: 'string', format: 'uri', example: 'https://www.linkedin.com' }
        }
      },
      PerfilSocialInput: {
        type: 'object',
        required: ['redSocialId', 'personaId', 'urlPerfil'],
        properties: {
          redSocialId: { type: 'integer', example: 1 },
          personaId: { type: 'integer', example: 1 },
          urlPerfil: {
            type: 'string',
            format: 'uri',
            maxLength: 255,
            example: 'https://www.linkedin.com/in/laura-gomez'
          }
        }
      },
      PerfilSocialUpdateInput: {
        type: 'object',
        properties: {
          urlPerfil: {
            type: 'string',
            format: 'uri',
            maxLength: 255,
            example: 'https://www.linkedin.com/in/laura-gomez'
          }
        }
      },
      PerfilSocial: {
        type: 'object',
        properties: {
          redSocialId: { type: 'integer', example: 1 },
          nombreRed: { type: 'string', example: 'LinkedIn' },
          personaId: { type: 'integer', example: 1 },
          urlPerfil: { type: 'string', format: 'uri', example: 'https://www.linkedin.com/in/laura-gomez' }
        }
      },
      ReporteDatos: {
        type: 'object',
        properties: {
          generadoPor: { type: 'string', example: 'prueba@administracion.com' },
          total: { type: 'integer', example: 3 },
          personas: { type: 'array', items: { $ref: '#/components/schemas/Persona' } }
        }
      }
    }
  }
};

module.exports = openapi;
