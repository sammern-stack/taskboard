import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import request from 'supertest'
import app from './app.js'
import { connectDatabase, disconnectDatabase } from './lib/database.js'
import { env } from './config/env.js'
import { BoardModel } from './modules/boards/boards.model.js'

describe('integrate mongo repository to app', () => {
  beforeAll(async () => await connectDatabase(env.MONGODB_URI))
  afterAll(async () => await disconnectDatabase())
  beforeEach(async () => await BoardModel.deleteMany({}))

  const BASE_URL = '/api/v1/boards'

  it('full lifecycle of the API', async () => {
    const createBoardReq = await request(app)
      .post(BASE_URL)
      .send({ name: 'Homework' })
    expect(createBoardReq.status).toBe(201)
    expect(createBoardReq.headers).haveOwnProperty('x-request-id')
    const boardId = createBoardReq.body.data.id

    const getBoards = await request(app).get(BASE_URL)
    expect(getBoards.status).toBe(200)
    expect(getBoards.body.data).toContainEqual(createBoardReq.body.data)
    expect(getBoards.body.meta).toMatchObject({
      page: 1,
      limit: 20,
      total: 1,
      totalPages: 1
    })

    const getBoard = await request(app).get(`${BASE_URL}/${boardId}`)
    expect(getBoard.status).toBe(200)
    expect(getBoard.body.data).toEqual(createBoardReq.body.data)

    const updateBoardReq = await request(app)
      .patch(`${BASE_URL}/${boardId}`)
      .send({ name: 'Assignment' })
    expect(updateBoardReq.status).toBe(200)
    expect(updateBoardReq.body.data).toMatchObject({
      id: boardId,
      name: 'Assignment',
      createdAt: createBoardReq.body.data.createdAt
    })
    expect(updateBoardReq.body.data.updatedAt).not.toBe(
      createBoardReq.body.data.updatedAt
    )

    const deleteBoardReq = await request(app).delete(`${BASE_URL}/${boardId}`)
    expect(deleteBoardReq.status).toBe(204)

    const getBoardAgain = await request(app).get(`${BASE_URL}/${boardId}`)
    expect(getBoardAgain.status).toBe(404)
    expect(getBoardAgain.body.error.code).toBe('NOT_FOUND_ERROR')
  })

  it('app uses MongoDB', async () => {
    const createBoardReq = await request(app)
      .post(BASE_URL)
      .send({ name: 'Homework' })
    expect(await BoardModel.countDocuments()).toBe(1)

    const findBoard = await BoardModel.findById(createBoardReq.body.data.id)
    expect(findBoard!.name).toBe('Homework')
  })
})
