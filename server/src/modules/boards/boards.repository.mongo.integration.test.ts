import { afterAll, beforeAll } from 'vitest'
import { BoardModel } from './boards.model.js'
import { runBoardRepositoryContract } from './boards.repository.contract.js'
import { createMongoBoardRepository } from './boards.repository.mongo.js'
import { connectDatabase, disconnectDatabase } from '../../lib/database.js'
import { env } from '../../config/env.js'

beforeAll(async () => await connectDatabase(env.MONGODB_URI))
afterAll(async () => await disconnectDatabase())

runBoardRepositoryContract('mongodb repo', () => ({
  repository: createMongoBoardRepository(),
  cleanup: async () => {
    await BoardModel.deleteMany({})
  }
}))
