import mongoose from 'mongoose'
import { logger } from './logger.js'

export async function connectDatabase(uri: string) {
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
}

export async function disconnectDatabase() {
  return mongoose.disconnect()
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
