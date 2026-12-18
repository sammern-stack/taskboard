import { z } from 'zod'
import { objectIdSchema } from '../../shared/schemas/objectId.schema.js'

export const boardResponseSchema = z.object({
  id: objectIdSchema,
  name: z.string(),
  description: z.string().optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime()
})

export const boardEnvelopeSchema = z.object({
  data: boardResponseSchema
})

export const boardListEnvelopeSchema = z.object({
  data: z.array(boardResponseSchema),
  meta: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number()
  })
})

export type BoardResponse = z.infer<typeof boardResponseSchema>
export type BoardEnvelope = z.infer<typeof boardEnvelopeSchema>
export type BoardListEnvelope = z.infer<typeof boardListEnvelopeSchema>
