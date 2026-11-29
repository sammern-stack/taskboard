import { runBoardRepositoryContract } from './boards.repository.contract.js'
import { createFakeBoardRepository } from './boards.repository.fake.js'

runBoardRepositoryContract('in-memory fake repo', () => ({
  repository: createFakeBoardRepository()
}))
