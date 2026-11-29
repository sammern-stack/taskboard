import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { connectDatabase, disconnectDatabase } from './database.js'
import { env } from '../config/env.js'
import mongoose from 'mongoose'

describe('database integration tests', () => {
  beforeAll(async () => {
    await connectDatabase(env.MONGODB_URI)
  })

  afterAll(async () => {
    await disconnectDatabase()
  })

  it('Database is connected', () => {
    expect(mongoose.connection.readyState).toBe(1)
  })

  it('credential work from test environment', async () => {
    expect(mongoose.connection.name).toMatch(/_test$/)

    const collection = mongoose.connection.collection('connection_check')
    const { insertedId } = await collection.insertOne({ name: 'Homework' })

    try {
      const document = await collection.findOne({ _id: insertedId })
      expect(document?.name).toBe('Homework')

      const deleted = await collection.deleteOne({ _id: insertedId })
      expect(deleted.deletedCount).toBe(1)

      const result = await collection.findOne({ _id: insertedId })
      expect(result).toBeNull()
    } finally {
      await collection.deleteOne({ _id: insertedId })
    }
  })
})
