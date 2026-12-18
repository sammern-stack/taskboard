import { Router } from 'express'
import type { BoardService } from './boards.service.js'
import { createBoardController } from './boards.controller.js'
import { validate } from '../../shared/middleware/validate.js'
import {
  createBoardSchema,
  updateBoardSchema,
  listBoardsQuerySchema
} from './boards.schema.js'
import { idParamSchema } from '../../shared/schemas/objectId.schema.js'

export function createBoardRouter(service: BoardService) {
  const router = Router()
  const controller = createBoardController(service)

  router
    .route('/')
    .post(validate(createBoardSchema), controller.create)
    .get(validate(listBoardsQuerySchema, 'query'), controller.list)

  router
    .route('/:id')
    .get(validate(idParamSchema, 'params'), controller.getOne)
    .patch(
      validate(idParamSchema, 'params'),
      validate(updateBoardSchema),
      controller.update
    )
    .delete(validate(idParamSchema, 'params'), controller.remove)

  return router
}
