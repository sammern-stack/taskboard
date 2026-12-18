import { z } from 'zod'

const MONGODB_ID = /^[0-9a-fA-F]{24}$/

export const objectIdSchema = z.string().regex(MONGODB_ID, 'Invalid Mongodb id')

export const idParamSchema = z.strictObject({
  id: objectIdSchema
})

export type IdParam = z.infer<typeof idParamSchema>
