import { NotFoundError } from '../../shared/errors/customErrors.js'
import type {
  CreateBoardInput,
  UpdateBoardInput,
  ListBoardsQuery
} from './boards.schema.js'
import type { BoardRepository } from './boards.types.js'

const boardNotFound = (boardId: string) => {
  return new NotFoundError('Board not found', { boardId })
}

export function createBoardService(repository: BoardRepository) {
  return {
    createBoard: (input: CreateBoardInput) => repository.create(input),
    listBoards: async (params?: ListBoardsQuery) => {
      const query = params || { page: 1, limit: 20 }
      const result = await repository.findAll(query)
      const totalPages =
        result.total === 0 ? 0 : Math.ceil(result.total / query.limit)
      return {
        items: result.items,
        total: result.total,
        totalPages,
        page: query.page,
        limit: query.limit
      }
    },
    getBoard: async (boardId: string) => {
      const board = await repository.findById(boardId)
      if (!board) throw boardNotFound(boardId)
      return board
    },
    updateBoard: async (boardId: string, updates: UpdateBoardInput) => {
      const updated = await repository.update(boardId, updates)
      if (!updated) throw boardNotFound(boardId)
      return updated
    },
    deleteBoard: async (boardId: string) => {
      const deleted = await repository.delete(boardId)
      if (!deleted) throw boardNotFound(boardId)
    }
  }
}

export type BoardService = ReturnType<typeof createBoardService>
