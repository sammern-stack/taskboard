import type { Request, Response } from 'express'
import type { BoardService } from './boards.service.js'
import { getValidated } from '../../shared/middleware/validate.js'
import type {
  UpdateBoardInput,
  CreateBoardInput,
  ListBoardsQuery
} from './boards.schema.js'
import type { IdParam } from '../../shared/schemas/objectId.schema.js'

export function createBoardController(service: BoardService) {
  return {
    create: async (_req: Request, res: Response) => {
      const body = getValidated<CreateBoardInput>(res, 'body')
      const newBoard = await service.createBoard(body)
      res.status(201).json({ data: newBoard })
    },
    list: async (_req: Request, res: Response) => {
      const query = getValidated<ListBoardsQuery>(res, 'query')
      const { items, page, limit, total, totalPages } =
        await service.listBoards(query)
      res
        .status(200)
        .json({ data: items, meta: { page, limit, total, totalPages } })
    },
    getOne: async (_req: Request, res: Response) => {
      const params = getValidated<IdParam>(res, 'params')
      const board = await service.getBoard(params.id)
      res.status(200).json({ data: board })
    },
    update: async (_req: Request, res: Response) => {
      const params = getValidated<IdParam>(res, 'params')
      const body = getValidated<UpdateBoardInput>(res, 'body')
      const updated = await service.updateBoard(params.id, body)
      res.status(200).json({ data: updated })
    },
    remove: async (_req: Request, res: Response) => {
      const params = getValidated<IdParam>(res, 'params')
      await service.deleteBoard(params.id)
      res.status(204).send()
    }
  }
}
