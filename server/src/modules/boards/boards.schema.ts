import { z } from 'zod'
import {
  BOARD_DESC_MAX_LENGTH,
  BOARD_LIST_DEFAULT_LIMIT,
  BOARD_LIST_DEFAULT_PAGE,
  BOARD_LIST_MAX_LIMIT,
  BOARD_NAME_MAX_LENGTH
} from './boards.constants.js'

const MONGODB_ID = /^[0-9a-fA-F]{24}$/
const NUMBER = /^\d+$/

export const createBoardSchema = z.strictObject({
  name: z.string().trim().min(1).max(BOARD_NAME_MAX_LENGTH),
  description: z.string().trim().max(BOARD_DESC_MAX_LENGTH).optional()
})

export const updateBoardSchema = createBoardSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: 'Provide at least one field to update'
  })

export const boardIdParamSchema = z.strictObject({
  id: z.string().regex(MONGODB_ID, 'Invalid Mongodb id')
})

type QueryOpts = 'page' | 'limit'
const positiveIntQuery = (name: QueryOpts, max?: number) => {
  const defaultQuery =
    name === 'page' ? BOARD_LIST_DEFAULT_PAGE : BOARD_LIST_DEFAULT_LIMIT

  return z
    .string()
    .refine((val) => val !== '', 'Value cannot be empty')
    .trim()
    .regex(NUMBER, `${name} must be a valid number`)
    .transform(Number)
    .pipe(
      max === undefined
        ? z.number().int().min(1)
        : z.number().int().min(1).max(max)
    )
    .default(defaultQuery)
}

export const listBoardsQuerySchema = z.strictObject({
  page: positiveIntQuery('page'),
  limit: positiveIntQuery('limit', BOARD_LIST_MAX_LIMIT)
})

export type CreateBoardInput = z.infer<typeof createBoardSchema>
export type UpdateBoardInput = z.infer<typeof updateBoardSchema>
export type BoardIdParam = z.infer<typeof boardIdParamSchema>
export type ListBoardsQuery = z.infer<typeof listBoardsQuerySchema>
