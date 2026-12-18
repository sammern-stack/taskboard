import { z } from 'zod'
import {
  BOARD_DESC_MAX_LENGTH,
  BOARD_LIST_DEFAULT_LIMIT,
  BOARD_LIST_DEFAULT_PAGE,
  BOARD_LIST_MAX_LIMIT,
  BOARD_NAME_MAX_LENGTH
} from './boards.constants.js'
import { createListQuerySchema } from '../../shared/schemas/pagination.schema.js'

export const createBoardSchema = z.strictObject({
  name: z.string().trim().min(1).max(BOARD_NAME_MAX_LENGTH),
  description: z.string().trim().max(BOARD_DESC_MAX_LENGTH).optional()
})

export const updateBoardSchema = createBoardSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: 'Provide at least one field to update'
  })

export const listBoardsQuerySchema = createListQuerySchema({
  defaultPage: BOARD_LIST_DEFAULT_PAGE,
  defaultLimit: BOARD_LIST_DEFAULT_LIMIT,
  maxLimit: BOARD_LIST_MAX_LIMIT
})

export type CreateBoardInput = z.infer<typeof createBoardSchema>
export type UpdateBoardInput = z.infer<typeof updateBoardSchema>
export type ListBoardsQuery = z.infer<typeof listBoardsQuerySchema>
