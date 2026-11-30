import { Router } from 'express'
import { createBoardService } from '../modules/boards/boards.service.js'
import { createBoardRouter } from '../modules/boards/boards.routes.js'
import { createMongoBoardRepository } from '../modules/boards/boards.repository.mongo.js'

const router = Router()

const repository = createMongoBoardRepository()
const service = createBoardService(repository)
const boardRouter = createBoardRouter(service)

router.use('/boards', boardRouter)

export default router
