// Especificación OpenAPI 3.0 del microservicio de autenticación.
// Se publica en /api-docs (Swagger UI) y /api-docs.json (JSON).
const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Administración Personas — Autenticación',
    version: '1.0.0',
    description:
      'Registro con verificación por correo (código de 6 dígitos o enlace), inicio de sesión con correo/contraseña y Google OAuth 2.0. Emite el JWT que usan los servicios de gestión y reportes. Para probar /api/auth/perfil: ejecuta POST /api/auth/login con prueba@administracion.com / Clave123, copia el valor de "token", pulsa Authorize y pégalo sin la palabra Bearer.'
  },
  servers: [{ url: '/', description: 'Este mismo servicio (local o Render)' }],
  tags: [
    { name: 'Salud', description: 'Estado del servicio' },
    { name: 'Correo', description: 'Registro, verificación y login con correo' },
    { name: 'OAuth', description: 'Google OAuth 2.0' },
    { name: 'Cuenta', description: 'Datos de la cuenta autenticada' }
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
                  servicio: 'srv-autenticacion',
                  mensaje: 'Microservicio de autenticacion funcionando correctamente'
                }
              }
            }
          }
        }
      }
    },
    '/api/auth/registro': {
      post: {
        tags: ['Correo'],
        summary: 'Registrar una cuenta',
        description:
          'Crea la cuenta sin verificar y envía por correo un código de 6 dígitos (15 min) y un enlace de verificación (24 h). El correo debe ser único.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegistroInput' },
              example: {
                correo: 'nuevo@ejemplo.com',
                password: 'Clave1234',
                nombre: 'Ana Pérez'
              }
            }
          }
        },
        responses: {
          201: {
            description: 'Cuenta creada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RegistroResponse' },
                example: {
                  mensaje: 'Cuenta creada. Revise su correo para el codigo de verificacion.',
                  cuenta: {
                    id: 10,
                    correo: 'nuevo@ejemplo.com',
                    nombre: 'Ana Pérez',
                    verificado: false
                  }
                }
              }
            }
          },
          400: { $ref: '#/components/responses/Error400' },
          409: {
            description: 'El correo ya está registrado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
                example: { error: 'El correo ya esta registrado', detalles: [] }
              }
            }
          }
        }
      }
    },
    '/api/auth/verificar': {
      post: {
        tags: ['Correo'],
        summary: 'Verificar la cuenta con el código de 6 dígitos',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/VerificacionCodigoInput' },
              example: { correo: 'nuevo@ejemplo.com', codigo: '123456' }
            }
          }
        },
        responses: {
          200: {
            description: 'Cuenta verificada o ya verificada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MensajeResponse' },
                example: { mensaje: 'Cuenta verificada correctamente.' }
              }
            }
          },
          400: { $ref: '#/components/responses/Error400' }
        }
      },
      get: {
        tags: ['Correo'],
        summary: 'Verificar la cuenta con el enlace de 24 horas',
        parameters: [
          {
            name: 'token',
            in: 'query',
            required: true,
            description: 'Token del enlace enviado por correo',
            schema: { type: 'string' }
          }
        ],
        responses: {
          200: {
            description: 'Cuenta verificada o ya verificada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MensajeResponse' }
              }
            }
          },
          400: { $ref: '#/components/responses/Error400' }
        }
      }
    },
    '/api/auth/reenviar-verificacion': {
      post: {
        tags: ['Correo'],
        summary: 'Reenviar la verificación',
        description:
          'Anula la verificación anterior y envía una nueva. Responde 200 aunque el correo no exista, para no revelar cuentas registradas.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', required: ['correo'], properties: { correo: { type: 'string', format: 'email' } } },
              example: { correo: 'nuevo@ejemplo.com' }
            }
          }
        },
        responses: {
          200: {
            description: 'Solicitud procesada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MensajeResponse' },
                example: {
                  mensaje: 'Si el correo corresponde a una cuenta sin verificar, se envio un nuevo codigo.'
                }
              }
            }
          },
          400: { $ref: '#/components/responses/Error400' }
        }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Correo'],
        summary: 'Iniciar sesión con correo y contraseña',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginInput' },
              example: { correo: 'prueba@administracion.com', password: 'Clave123' }
            }
          }
        },
        responses: {
          200: {
            description: 'Token JWT y datos de la cuenta',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginResponse' },
                example: {
                  token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                  cuenta: {
                    id: 1,
                    correo: 'prueba@administracion.com',
                    nombre: 'Cuenta de prueba',
                    verificado: true
                  }
                }
              }
            }
          },
          400: { $ref: '#/components/responses/Error400' },
          401: {
            description: 'Correo o contraseña incorrectos',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
                example: { error: 'Correo o contraseña incorrectos', detalles: [] }
              }
            }
          },
          403: {
            description: 'La cuenta existe pero no está verificada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
                example: {
                  error: 'La cuenta no esta verificada. Revise su correo o solicite el reenvio',
                  detalles: []
                }
              }
            }
          }
        }
      }
    },
    '/api/auth/perfil': {
      get: {
        tags: ['Cuenta'],
        summary: 'Perfil de la cuenta autenticada',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Datos de la cuenta (sin contraseña ni hash)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Cuenta' },
                example: {
                  id: 1,
                  correo: 'prueba@administracion.com',
                  nombre: 'Cuenta de prueba',
                  verificado: true
                }
              }
            }
          },
          401: { $ref: '#/components/responses/Error401' },
          404: { $ref: '#/components/responses/Error404' }
        }
      }
    },
    '/api/auth/google': {
      get: {
        tags: ['OAuth'],
        summary: 'Iniciar el flujo de Google OAuth 2.0',
        description:
          'Redirige al proveedor de Google. Si se envia redirect=miapp://login, al terminar vuelve al enlace profundo de la app movil; si se omite, vuelve al frontend web.',
        parameters: [
          {
            name: 'redirect',
            in: 'query',
            required: false,
            description: 'Enlace profundo de la app movil (miapp://login).',
            schema: { type: 'string' }
          }
        ],
        responses: {
          302: { description: 'Redirección a Google' }
        }
      }
    },
    '/api/auth/google/callback': {
      get: {
        tags: ['OAuth'],
        summary: 'Callback de Google',
        description:
          'Google redirige aquí. El servicio valida el state y luego redirige a APP_REDIRECT_URL con un código de un solo uso.',
        parameters: [
          { name: 'code', in: 'query', required: true, schema: { type: 'string' } },
          { name: 'state', in: 'query', required: true, schema: { type: 'string' } }
        ],
        responses: {
          302: { description: 'Redirección a la app con ?codigo=...' },
          400: { $ref: '#/components/responses/Error400' }
        }
      }
    },
    '/api/auth/oauth/resultado': {
      get: {
        tags: ['OAuth'],
        summary: 'Mostrar el código OAuth recibido (prueba)',
        parameters: [{ name: 'codigo', in: 'query', required: false, schema: { type: 'string' } }],
        responses: {
          200: {
            description: 'Código de un solo uso',
            content: {
              'application/json': {
                example: {
                  mensaje:
                    'Intercambie este codigo por su token en POST /api/auth/oauth/token con el body { "codigo": "..." }',
                  codigo: 'abc123...'
                }
              }
            }
          }
        }
      }
    },
    '/api/auth/oauth/token': {
      post: {
        tags: ['OAuth'],
        summary: 'Canjear el código OAuth por un JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['codigo'],
                properties: { codigo: { type: 'string', minLength: 20 } }
              },
              example: { codigo: 'abc123...' }
            }
          }
        },
        responses: {
          200: {
            description: 'Token JWT y datos de la cuenta',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } }
            }
          },
          400: { $ref: '#/components/responses/Error400' },
          401: { $ref: '#/components/responses/Error401' }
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
          'Pega solo el JWT devuelto por POST /api/auth/login o POST /api/auth/oauth/token. Swagger agrega el prefijo Bearer automáticamente; no lo escribas dos veces.'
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
      Cuenta: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          correo: { type: 'string', format: 'email', example: 'prueba@administracion.com' },
          nombre: { type: 'string', example: 'Cuenta de prueba' },
          verificado: { type: 'boolean', example: true }
        }
      },
      RegistroInput: {
        type: 'object',
        required: ['correo', 'password', 'nombre'],
        properties: {
          correo: { type: 'string', format: 'email', maxLength: 120 },
          password: {
            type: 'string',
            minLength: 8,
            description: 'Mínimo 8 caracteres, con mayúscula, minúscula y número',
            example: 'Clave1234'
          },
          nombre: { type: 'string', maxLength: 80 }
        }
      },
      RegistroResponse: {
        type: 'object',
        properties: {
          mensaje: { type: 'string' },
          cuenta: { $ref: '#/components/schemas/Cuenta' }
        }
      },
      LoginInput: {
        type: 'object',
        required: ['correo', 'password'],
        properties: {
          correo: { type: 'string', format: 'email', example: 'prueba@administracion.com' },
          password: { type: 'string', example: 'Clave123' }
        }
      },
      LoginResponse: {
        type: 'object',
        properties: {
          token: { type: 'string', description: 'JWT HS256' },
          cuenta: { $ref: '#/components/schemas/Cuenta' }
        }
      },
      VerificacionCodigoInput: {
        type: 'object',
        required: ['correo', 'codigo'],
        properties: {
          correo: { type: 'string', format: 'email' },
          codigo: { type: 'string', pattern: '^\\d{6}$', example: '123456' }
        }
      },
      MensajeResponse: {
        type: 'object',
        properties: { mensaje: { type: 'string' } }
      }
    },
    responses: {
      Error400: {
        description: 'Datos inválidos',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: {
              error: 'Datos invalidos',
              detalles: ['El campo correo es obligatorio']
            }
          }
        }
      },
      Error401: {
        description: 'No autenticado o token inválido',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: { error: 'Token no proporcionado', detalles: [] }
          }
        }
      },
      Error404: {
        description: 'Recurso no encontrado',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: { error: 'Cuenta no encontrada', detalles: [] }
          }
        }
      }
    }
  }
};

module.exports = openapi;
