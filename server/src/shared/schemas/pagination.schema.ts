import { z } from 'zod'

const NUMBER = /^\d+$/

type QueryOpts = 'page' | 'limit'

const positiveIntQuery = (
  name: QueryOpts,
  defaultQuery: number,
  max?: number
) => {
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

type ListQueryOptions = {
  defaultPage: number
  defaultLimit: number
  maxLimit: number
}

export const createListQuerySchema = ({
  defaultPage,
  defaultLimit,
  maxLimit
}: ListQueryOptions) => {
  return z.strictObject({
    page: positiveIntQuery('page', defaultPage),
    limit: positiveIntQuery('limit', defaultLimit, maxLimit)
  })
}

export const paginationMetaSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number()
})
