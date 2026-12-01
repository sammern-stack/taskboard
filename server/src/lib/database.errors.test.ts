import { describe, expect, it } from 'vitest'
import {
  isDatabaseUnavailableError,
  withDatabaseErrorHandling
} from './database.js'
import { ServiceUnavailableError } from '../shared/errors/customErrors.js'

describe('isDatabaseUnavailableError', () => {
  it.each([
    'MongoServerSelectionError',
    'MongooseServerSelectionError',
    'MongoNetworkError',
    'MongoNetworkTimeoutError'
  ])('returns true for %s', (name) => {
    const error = Object.assign(new Error('x'), { name })
    expect(isDatabaseUnavailableError(error)).toBe(true)
  })

  it('returns true for a Mongoose buffering timeout', () => {
    const error = Object.assign(
      new Error('Operation `boards.find()` buffering timed out after 10000ms'),
      { name: 'MongooseError' }
    )
    expect(isDatabaseUnavailableError(error)).toBe(true)
  })

  it.each([
    'ValidationError',
    'CastError',
    'MongoServerError',
    'MongooseError'
  ])('returns false for an unrelated %s', (name) => {
    const error = Object.assign(new Error('x'), { name })
    expect(isDatabaseUnavailableError(error)).toBe(false)
  })

  it('returns false for a buffering timeout with a different error name', () => {
    expect(isDatabaseUnavailableError(new Error('buffering timed out'))).toBe(
      false
    )
  })

  it.each([new Error('boom'), null, 'MongoNetworkError'])(
    'returns false for %s',
    (error) => {
      expect(isDatabaseUnavailableError(error)).toBe(false)
    }
  )
})

describe('withDatabaseErrorHandling', () => {
  it('returns the result of a successful operation', async () => {
    const result = { id: 'board-1' }

    await expect(withDatabaseErrorHandling(async () => result)).resolves.toBe(
      result
    )
  })

  it('turns an unavailable database error into a ServiceUnavailableError', async () => {
    const error = Object.assign(new Error('x'), { name: 'MongoNetworkError' })

    await expect(
      withDatabaseErrorHandling(async () => {
        throw error
      })
    ).rejects.toBeInstanceOf(ServiceUnavailableError)
  })

  it('rethrows other errors unchanged', async () => {
    const error = new Error('boom')

    await expect(
      withDatabaseErrorHandling(async () => {
        throw error
      })
    ).rejects.toBe(error)
  })
})
