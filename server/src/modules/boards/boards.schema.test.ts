import { describe, it, expect } from 'vitest'
import {
  createBoardSchema,
  updateBoardSchema,
  listBoardsQuerySchema
} from './boards.schema.js'
import { idParamSchema } from '../../shared/schemas/objectId.schema.js'

const invalidStringValues = [
  ['empty string', ''],
  ['string only spaces', '  '],
  ['over 100 chars', 'a'.repeat(101)]
]

describe('validate using createBoardSchema', () => {
  it('a valid name passes', () => {
    const input = { name: 'Homework' }
    const result = createBoardSchema.safeParse(input)
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual(input)
  })

  it('around whitespaces should be trimmed', () => {
    const input = { name: '  Paul  ' }
    const result = createBoardSchema.safeParse(input)
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual({ name: 'Paul' })
  })

  it('trims whitespace around the description', () => {
    const result = createBoardSchema.parse({
      name: 'Homework',
      description: '  hi  '
    })
    expect(result.description).toBe('hi')
  })

  it.each(invalidStringValues)(
    'empty value or just spaces should fail %s',
    (_description, current) => {
      const result = createBoardSchema.safeParse({ name: current })
      expect(result.success).toBeFalsy()
    }
  )

  it('name up to 100 characters should pass', () => {
    const input = { name: 'a'.repeat(100) }
    const result = createBoardSchema.safeParse(input)
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual(input)
  })

  it('name over 100 characters should fail', () => {
    const input = { name: 'a'.repeat(101) }
    const result = createBoardSchema.safeParse(input)
    expect(result.success).toBeFalsy()
  })

  it('missing name property should fail', () => {
    const input = { description: 'optional-board-description-content' }
    const result = createBoardSchema.safeParse(input)
    expect(result.success).toBeFalsy()
  })

  it('description if present and over 500 characters should fail', () => {
    const input = { name: 'Paul', description: 'a'.repeat(501) }
    const result = createBoardSchema.safeParse(input)
    expect(result.success).toBeFalsy()
  })

  it('description if present and under 500 characters should pass', () => {
    const input = { name: 'Paul', description: 'a'.repeat(500) }
    const result = createBoardSchema.safeParse(input)
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual(input)
  })

  it('if unknown field is present it should be rejected', () => {
    const input = {
      name: 'Paul',
      description: 'a'.repeat(500),
      unknown: 'what-is-this'
    }
    const result = createBoardSchema.safeParse(input)
    expect(result.success).toBeFalsy()
  })
})

describe('validate using updateBoardSchema', () => {
  it('if name is only present should pass', () => {
    const updates = { name: 'Peter' }
    const result = updateBoardSchema.safeParse(updates)
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual(updates)
  })

  it('if description is only present should pass', () => {
    const updates = { description: 'a'.repeat(500) }
    const result = updateBoardSchema.safeParse(updates)
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual(updates)
  })

  it('if empty object was provided should fail', () => {
    const updates = {}
    const result = updateBoardSchema.safeParse(updates)
    expect(result.success).toBeFalsy()
  })

  it('a valid name passes', () => {
    const updates = { name: 'Homework' }
    const result = updateBoardSchema.safeParse(updates)
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual(updates)
  })

  it('around whitespaces should be trimmed', () => {
    const updates = { name: '  Paul  ' }
    const result = updateBoardSchema.safeParse(updates)
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual({ name: 'Paul' })
  })

  it('trims whitespace around the description', () => {
    const result = updateBoardSchema.parse({ description: '  hi  ' })
    expect(result.description).toBe('hi')
  })

  it.each(invalidStringValues)(
    'empty value or just spaces should fail %s',
    (_description, current) => {
      const result = updateBoardSchema.safeParse({ name: current })
      expect(result.success).toBeFalsy()
    }
  )

  it('name up to 100 characters should pass', () => {
    const updates = { name: 'a'.repeat(100) }
    const result = updateBoardSchema.safeParse(updates)
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual(updates)
  })

  it('description if present and over 500 characters should fail', () => {
    const updates = { name: 'Paul', description: 'a'.repeat(501) }
    const result = updateBoardSchema.safeParse(updates)
    expect(result.success).toBeFalsy()
  })

  it('description if present and under 500 characters should pass', () => {
    const updates = { name: 'Paul', description: 'a'.repeat(500) }
    const result = updateBoardSchema.safeParse(updates)
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual(updates)
  })

  it('if unknown field is present it should be rejected', () => {
    const updates = {
      name: 'Paul',
      description: 'a'.repeat(500),
      unknown: 'what-is-this'
    }
    const result = updateBoardSchema.safeParse(updates)
    expect(result.success).toBeFalsy()
  })
})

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

const invalidQueries = [
  ['invalid page value', { page: '0', limit: '5' }],
  ['negative page value', { page: '-1', limit: '5' }],
  ['invalid limit value', { page: '1', limit: '0' }],
  ['decimals value', { page: '1.5', limit: '5.1' }],
  ['non-number values', { page: 'abc', limit: 'abc' }],
  ['empty strings', { page: '', limit: '' }]
]

describe('validate using listBoardsQuerySchema', () => {
  it('passing an empty query returns the default query', () => {
    const result = listBoardsQuerySchema.safeParse({})
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual({ page: 1, limit: 20 })
  })

  it('valid strings parses and converts them to numbers', () => {
    const result = listBoardsQuerySchema.safeParse({ page: '1', limit: '5' })
    expect(result.success).toBeTruthy()
    expect(result.data).toEqual({ page: 1, limit: 5 })
  })

  describe('limit up to 100 is valid, over fails', () => {
    it('limit of 100 passes', () => {
      const result = listBoardsQuerySchema.safeParse({
        page: '1',
        limit: '100'
      })
      expect(result.success).toBeTruthy()
      expect(result.data).toEqual({ page: 1, limit: 100 })
    })

    it('limit of 101 fails', () => {
      const result = listBoardsQuerySchema.safeParse({
        page: '1',
        limit: '101'
      })
      expect(result.success).toBeFalsy()
    })
  })

  it.each(invalidQueries)('invalid query values %s', (_desc, current) => {
    const result = listBoardsQuerySchema.safeParse(current)
    expect(result.success).toBeFalsy()
  })

  it('unknown query field fails', () => {
    const result = listBoardsQuerySchema.safeParse({
      page: '1',
      limit: '5',
      total: '50'
    })
    expect(result.success).toBeFalsy()
  })
})
