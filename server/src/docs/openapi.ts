import type { OpenAPIV3, OpenAPIV3_1 } from 'openapi-types'
import { z } from 'zod'
import {
  boardListEnvelopeSchema,
  boardResponseSchema
} from '../modules/boards/boards.responses.js'
import { errorResponseSchema } from '../shared/schemas/error.response.js'
import {
  boardIdParamSchema,
  createBoardSchema,
  updateBoardSchema
} from '../modules/boards/boards.schema.js'
import {
  BOARD_LIST_DEFAULT_LIMIT,
  BOARD_LIST_DEFAULT_PAGE,
  BOARD_LIST_MAX_LIMIT
} from '../modules/boards/boards.constants.js'

const toOpenApiSchema = (
  schema: z.ZodType,
  io: 'input' | 'output' = 'input'
) => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $schema, ...result } = z.toJSONSchema(schema, { io })
  return result as OpenAPIV3_1.SchemaObject
}

const boardIdParameter: OpenAPIV3_1.ParameterObject = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'A 24-character hexadecimal board ID',
  schema: toOpenApiSchema(
    boardIdParamSchema.shape.id
  ) as OpenAPIV3.ParameterObject['schema']
}

const boardResponse = {
  description: 'A board',
  content: {
    'application/json': {
      schema: {
        type: 'object',
        required: ['data'],
        properties: { data: { $ref: '#/components/schemas/Board' } }
      }
    }
  }
} satisfies OpenAPIV3_1.ResponseObject

const validationError = {
  description: 'Invalid request data or malformed JSON',
  content: {
    'application/json': { schema: { $ref: '#/components/schemas/Error' } }
  }
} satisfies OpenAPIV3_1.ResponseObject

const notFoundError = {
  description: 'Board not found',
  content: {
    'application/json': { schema: { $ref: '#/components/schemas/Error' } }
  }
} satisfies OpenAPIV3_1.ResponseObject

const databaseUnavailable = {
  description: 'The database is temporarily unavailable',
  headers: {
    'Retry-After': {
      description: 'Seconds before retrying; defaults to 5',
      schema: { type: 'integer', minimum: 0 }
    } satisfies OpenAPIV3_1.HeaderObject
  },
  content: {
    'application/json': { schema: { $ref: '#/components/schemas/Error' } }
  }
} satisfies OpenAPIV3_1.ResponseObject

export const buildOpenApiDocument = (): OpenAPIV3_1.Document => ({
  openapi: '3.1.0',
  info: {
    title: 'Taskboard API',
    description: 'An API for managing taskboards and tasks.',
    version: '1.0.0'
  },
  components: {
    schemas: {
      Board: toOpenApiSchema(boardResponseSchema),
      Error: toOpenApiSchema(errorResponseSchema),
      PaginationMeta: toOpenApiSchema(boardListEnvelopeSchema.shape.meta),
      CreateBoard: toOpenApiSchema(createBoardSchema, 'input'),
      UpdateBoard: {
        ...toOpenApiSchema(updateBoardSchema, 'input'),
        minProperties: 1
      }
    }
  },
  paths: {
    '/api/v1/boards': {
      get: {
        summary: 'List boards',
        tags: ['Boards'],
        operationId: 'listBoards',
        parameters: [
          {
            name: 'page',
            in: 'query',
            description: 'Page number, starting at 1',
            schema: {
              type: 'integer',
              minimum: 1,
              default: BOARD_LIST_DEFAULT_PAGE
            }
          },
          {
            name: 'limit',
            in: 'query',
            description: 'Maximum number of boards per page',
            schema: {
              type: 'integer',
              minimum: 1,
              maximum: BOARD_LIST_MAX_LIMIT,
              default: BOARD_LIST_DEFAULT_LIMIT
            }
          }
        ],
        responses: {
          '200': {
            description: 'A page of boards',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['data', 'meta'],
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Board' }
                    },
                    meta: { $ref: '#/components/schemas/PaginationMeta' }
                  }
                }
              }
            }
          },
          '400': validationError,
          '503': databaseUnavailable
        }
      },
      post: {
        summary: 'Create a board',
        tags: ['Boards'],
        operationId: 'createBoard',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateBoard' }
            }
          }
        },
        responses: {
          '201': boardResponse,
          '400': validationError,
          '503': databaseUnavailable
        }
      }
    },
    '/api/v1/boards/{id}': {
      parameters: [boardIdParameter],
      get: {
        summary: 'Get a board',
        tags: ['Boards'],
        operationId: 'getBoard',
        responses: {
          '200': boardResponse,
          '400': validationError,
          '404': notFoundError,
          '503': databaseUnavailable
        }
      },
      patch: {
        summary: 'Update a board',
        tags: ['Boards'],
        operationId: 'updateBoard',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateBoard' }
            }
          }
        },
        responses: {
          '200': boardResponse,
          '400': validationError,
          '404': notFoundError,
          '503': databaseUnavailable
        }
      },
      delete: {
        summary: 'Delete a board',
        tags: ['Boards'],
        operationId: 'deleteBoard',
        responses: {
          '204': { description: 'Board deleted; no response body' },
          '400': validationError,
          '404': notFoundError,
          '503': databaseUnavailable
        }
      }
    },
    '/api/health': {
      get: {
        summary: 'Check process liveness',
        tags: ['Health'],
        operationId: 'getHealth',
        responses: {
          '200': {
            description: 'The process is running',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['status'],
                  properties: { status: { type: 'string', const: 'ok' } }
                }
              }
            }
          }
        }
      }
    },
    '/api/ready': {
      get: {
        summary: 'Check database readiness',
        tags: ['Health'],
        operationId: 'getReadiness',
        responses: {
          '200': {
            description: 'The database is ready',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['status', 'checks'],
                  properties: {
                    status: { type: 'string', const: 'ok' },
                    checks: {
                      type: 'object',
                      required: ['database'],
                      properties: {
                        database: { type: 'string', const: 'up' }
                      }
                    }
                  }
                }
              }
            }
          },
          '503': {
            description:
              'The database is unavailable; this readiness response does not send Retry-After',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['status', 'checks'],
                  properties: {
                    status: { type: 'string', const: 'unavailable' },
                    checks: {
                      type: 'object',
                      required: ['database'],
                      properties: {
                        database: { type: 'string', const: 'down' }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
})
