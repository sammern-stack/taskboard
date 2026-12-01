import mongoose from 'mongoose'
import { logger } from './logger.js'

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

mongoose.connection.on('disconnected', () => {
  logger.warn('Database was disconnected')
})

mongoose.connection.on('reconnected', () => {
  logger.info('Database was reconnected')
})

mongoose.connection.on('error', (err) => {
  logger.error({ err }, 'Database had an error')
})
