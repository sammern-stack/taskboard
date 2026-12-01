import mongoose from 'mongoose'
import { logger } from './logger.js'
import { ServiceUnavailableError } from '../shared/errors/customErrors.js'

export async function connectDatabase(uri: string) {
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
}

export async function disconnectDatabase() {
  return mongoose.disconnect()
}

export async function isDatabaseReady() {
  if (mongoose.connection.readyState !== 1) return false
  if (mongoose.connection.db === undefined) return false

  try {
    await mongoose.connection.db.admin().ping()
    return true
  } catch {
    return false
  }
}

const unavailableErrorNames = new Set([
  'MongoServerSelectionError',
  'MongooseServerSelectionError',
  'MongoNetworkError',
  'MongoNetworkTimeoutError'
])

export function isDatabaseUnavailableError(error: unknown): boolean {
  if (!(error instanceof Error)) return false

  return (
    unavailableErrorNames.has(error.name) ||
    (error.name === 'MongooseError' &&
      error.message.includes('buffering timed out'))
  )
}

export async function withDatabaseErrorHandling<T>(
  operation: () => Promise<T>
): Promise<T> {
  try {
    return await operation()
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      logger.warn({ err: error }, 'Database unavailable')
      throw new ServiceUnavailableError(
        'The service is temporarily unavailable'
      )
    }

    throw error
  }
}

mongoose.connection.on('disconnected', () => {
  logger.warn('Database was disconnected')
})

mongoose.connection.on('reconnected', () => {
  logger.info('Database was reconnected')
})

mongoose.connection.on('error', (err) => {
  logger.error({ err }, 'Database had an error')
})
