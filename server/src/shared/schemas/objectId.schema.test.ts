import { describe, expect, it } from 'vitest'
import { idParamSchema } from './objectId.schema.js'

describe('validate using idParamSchema', () => {
  it('a valid mongodb ObjectId should pass', () => {
    const input = { id: '507f1f77bcf86cd799439011' }
    const result = idParamSchema.safeParse(input)
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual(input)
  })

  it('an invalid mongodb ObjectId should fail', () => {
    const input = { id: 'an-invalid-mongodb-id' }
    const result = idParamSchema.safeParse(input)
    expect(result.success).toBeFalsy()
  })
})
