import { describe, it, expect, beforeEach, vi } from 'vitest'
import request from 'supertest'
import express from 'express'
import type { Express } from 'express'
import { randomBytes } from 'node:crypto'
import { errorHandler } from '../../shared/middleware/errorHandler.js'
import { createFakeBoardRepository } from './boards.repository.fake.js'
import { createBoardService, type BoardService } from './boards.service.js'
import { createBoardRouter } from './boards.routes.js'
import {
  boardEnvelopeSchema,
  boardListEnvelopeSchema
} from './boards.responses.js'
import { errorResponseSchema } from '../../shared/schemas/error.response.js'

describe('board routes', () => {
  let app: Express
  let service: BoardService
  const BASE_URL = '/api/v1/boards'

  beforeEach(() => {
    app = express()
    app.use(express.json())
    service = createBoardService(createFakeBoardRepository())
    const routes = createBoardRouter(service)
    app.use('/api/v1/boards', routes)
    app.use(errorHandler)
  })

  const createBoard = async (
    body = {
      name: 'Homework',
      description: 'Complete them before the semester ends'
    }
  ) => (await request(app).post(BASE_URL).send(body)).body.data

  describe(`POST ${BASE_URL}`, () => {
    it('valid body returns 201 and the created body and Date as ISO', async () => {
      const res = await request(app).post(BASE_URL).send({ name: 'Homework' })

      expect(res.status).toBe(201)
      expect(boardEnvelopeSchema.safeParse(res.body).success).toBe(true)
      expect(res.body.data).toMatchObject({ name: 'Homework' })

      const { createdAt } = res.body.data
      expect(typeof createdAt).toBe('string')
      expect(new Date(createdAt).toISOString()).toBe(createdAt)
    })

    describe('returns a 400 error', () => {
      it('for empty name value', async () => {
        const res = await request(app).post(BASE_URL).send({ name: '' })

        expect(res.status).toBe(400)
        expect(errorResponseSchema.safeParse(res.body).success).toBe(true)
        expect(res.body.error.code).toBe('VALIDATION_ERROR')
        expect(res.body.error).toHaveProperty('details')
      })

      it('for unknown field', async () => {
        const res = await request(app)
          .post(BASE_URL)
          .send({ name: 'Homework', user: 'Paul' })

        expect(res.status).toBe(400)
        expect(errorResponseSchema.safeParse(res.body).success).toBe(true)
        expect(res.body.error.code).toBe('VALIDATION_ERROR')
      })

      it('a malformed json was provided', async () => {
        const res = await request(app)
          .post(BASE_URL)
          .set('Content-Type', 'application/json')
          .send("{ name: 'Paul' ")

        expect(res.status).toBe(400)
        expect(errorResponseSchema.safeParse(res.body).success).toBe(true)
        expect(res.body.error.code).toBe('INVALID_JSON')
      })
    })

    it('after POST the board will be to the next GET', async () => {
      const board = await request(app).post(BASE_URL).send({ name: 'Homework' })
      const boards = await request(app).get(BASE_URL)
      expect(boards.body.data).toEqual([board.body.data])
    })
  })

  describe(`GET ${BASE_URL}`, () => {
    it('if boards are present shows with creation order', async () => {
      const board1 = await service.createBoard({ name: 'Homework' })
      const board2 = await service.createBoard({ name: 'FindAJob' })
      const board3 = await service.createBoard({ name: 'Groceries' })

      const res = await request(app).get(BASE_URL)
      expect(res.status).toBe(200)
      expect(boardListEnvelopeSchema.safeParse(res.body).success).toBe(true)
      expect(res.body.data).toEqual(
        [board1, board2, board3].map((board) => ({
          ...board,
          createdAt: board.createdAt.toISOString(),
          updatedAt: board.updatedAt.toISOString()
        }))
      )
    })

    it('if no boards exists returns an empty array', async () => {
      const res = await request(app).get(BASE_URL)
      expect(res.status).toBe(200)
      expect(boardListEnvelopeSchema.safeParse(res.body).success).toBe(true)
      expect(res.body.data).toEqual([])
    })

    it('if called with empty query returns the meta object with page 1 and limit 20', async () => {
      const res = await request(app).get(BASE_URL)
      expect(res.status).toBe(200)
      expect(boardListEnvelopeSchema.safeParse(res.body).success).toBe(true)
      expect(res.body.meta).toEqual({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0
      })
    })

    it('with 5 boards ?page=2&limit=2 returns the 3rd and 4th board, meta has total:5, totalPages:3', async () => {
      await createBoard()
      await createBoard()
      const board3 = await createBoard()
      const board4 = await createBoard()
      await createBoard()

      const res = await request(app).get(`${BASE_URL}?page=2&limit=2`)
      expect(res.status).toBe(200)
      expect(boardListEnvelopeSchema.safeParse(res.body).success).toBe(true)
      expect(res.body.data).toEqual([board3, board4])
      expect(res.body.meta).toMatchObject({
        total: 5,
        totalPages: 3
      })
    })

    it('a query of ?page=99 returns 200 with empty data: []', async () => {
      await createBoard()
      await createBoard()

      const res = await request(app).get(`${BASE_URL}?page=99`)
      expect(res.status).toBe(200)
      expect(boardListEnvelopeSchema.safeParse(res.body).success).toBe(true)
      expect(res.body.data).toEqual([])
    })

    describe('returns 400 VALIDATION_ERROR when', () => {
      it.each([
        ['?limit=1000 exceeds max limit', '?limit=1000'],
        ['?page=abc is not a valid number', '?page=abc'],
        ['?unknown=1 contains unknown field', '?unknown=1'],
        ['?page=1&page=2 same key twice arrives as array', '?page=1&page=2']
      ])('%s', async (_description, query) => {
        const res = await request(app).get(`${BASE_URL}${query}`)
        expect(res.status).toBe(400)
        expect(errorResponseSchema.safeParse(res.body).success).toBe(true)
        expect(res.body.error.code).toBe('VALIDATION_ERROR')
      })
    })
  })

  describe(`GET ${BASE_URL}/:id`, () => {
    it('an existing board returns 200 and the board at the response body', async () => {
      const board = await service.createBoard({ name: 'Homework' })
      const res = await request(app).get(`${BASE_URL}/${board.id}`)
      expect(res.status).toBe(200)
      expect(boardEnvelopeSchema.safeParse(res.body).success).toBe(true)
      expect(res.body.data).toEqual({
        ...board,
        updatedAt: board.updatedAt.toISOString(),
        createdAt: board.createdAt.toISOString()
      })
    })

    it('when valid id provided but no board found returns 404', async () => {
      const unknownId = randomBytes(12).toString('hex')
      const res = await request(app).get(`${BASE_URL}/${unknownId}`)
      expect(res.status).toBe(404)
      expect(errorResponseSchema.safeParse(res.body).success).toBe(true)
      expect(res.body.error.code).toBe('NOT_FOUND_ERROR')
    })

    it('when malformed id was provided return 400 validation error', async () => {
      const spy = vi.spyOn(service, 'getBoard')
      const res = await request(app).get(`${BASE_URL}/an-invalid-id`)
      expect(res.status).toBe(400)
      expect(errorResponseSchema.safeParse(res.body).success).toBe(true)
      expect(res.body.error.code).toBe('VALIDATION_ERROR')
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe(`PATCH ${BASE_URL}/:id`, () => {
    it('after updating only name res contains new name, old description', async () => {
      const board = await createBoard()

      const res = await request(app)
        .patch(`${BASE_URL}/${board.id}`)
        .send({ name: 'Project' })

      expect(res.status).toBe(200)
      expect(boardEnvelopeSchema.safeParse(res.body).success).toBe(true)
      expect(res.body.data.name).toBe('Project')
      expect(res.body.data.description).toBe(board.description)
    })

    it('after calling PATCH next GET shows updated board', async () => {
      const board = await createBoard()

      const res = await request(app)
        .patch(`${BASE_URL}/${board.id}`)
        .send({ name: 'Project' })

      const boards = await request(app).get(BASE_URL)

      expect(boards.status).toBe(200)
      expect(boards.body.data).toEqual([res.body.data])
    })

    describe('returns 400 when', () => {
      it('sends empty body: {}', async () => {
        const board = await createBoard()

        const res = await request(app).patch(`${BASE_URL}/${board.id}`).send({})

        expect(res.status).toBe(400)
        expect(errorResponseSchema.safeParse(res.body).success).toBe(true)
        expect(res.body.error.code).toBe('VALIDATION_ERROR')
      })

      it('sends empty name value', async () => {
        const board = await createBoard()

        const res = await request(app)
          .patch(`${BASE_URL}/${board.id}`)
          .send({ name: '' })

        expect(res.status).toBe(400)
        expect(errorResponseSchema.safeParse(res.body).success).toBe(true)
        expect(res.body.error.code).toBe('VALIDATION_ERROR')
      })

      it('sends unknown field', async () => {
        const board = await createBoard()

        const res = await request(app)
          .patch(`${BASE_URL}/${board.id}`)
          .send({ name: 'Homework', unknownField: 'something' })

        expect(res.status).toBe(400)
        expect(errorResponseSchema.safeParse(res.body).success).toBe(true)
        expect(res.body.error.code).toBe('VALIDATION_ERROR')
      })

      it("malformed id that doesn't exists, even with valid body", async () => {
        await createBoard()

        const res = await request(app)
          .patch(`${BASE_URL}/unknown-id`)
          .send({ name: 'Project' })

        expect(res.status).toBe(400)
        expect(errorResponseSchema.safeParse(res.body).success).toBe(true)
        expect(res.body.error.code).toBe('VALIDATION_ERROR')
      })
    })

    it("well-formed id that doesn't exist return 404 not found", async () => {
      const randomValidId = randomBytes(12).toString('hex')
      await createBoard()

      const res = await request(app)
        .patch(`${BASE_URL}/${randomValidId}`)
        .send({ name: 'Project' })

      expect(res.status).toBe(404)
      expect(errorResponseSchema.safeParse(res.body).success).toBe(true)
      expect(res.body.error.code).toBe('NOT_FOUND_ERROR')
    })
  })

  describe(`DELETE ${BASE_URL}/:id`, () => {
    it('existing boards sends back 204 with empty body', async () => {
      const board = await createBoard()
      const res = await request(app).delete(`${BASE_URL}/${board.id}`)

      expect(res.status).toBe(204)
      expect(res.text).toBe('')
    })

    it('after delete GET /:id return 404 and GET / no longer list it', async () => {
      const board = await createBoard()

      const deleted = await request(app).delete(`${BASE_URL}/${board.id}`)
      expect(deleted.status).toBe(204)

      const getBoard = await request(app).get(`${BASE_URL}/${board.id}`)
      expect(getBoard.status).toBe(404)

      const boards = await request(app).get(BASE_URL)
      expect(boards.body.data).toEqual([])
    })

    it('malformed id returns 400', async () => {
      await createBoard()
      const deleted = await request(app).delete(`${BASE_URL}/unknown-id`)

      expect(deleted.status).toBe(400)
    })

    it("well-formed id but doesn't exists return a 404 not found error", async () => {
      const randomValidId = randomBytes(12).toString('hex')
      await createBoard()
      const deleted = await request(app).delete(`${BASE_URL}/${randomValidId}`)

      expect(deleted.status).toBe(404)
      expect(deleted.body.error.code).toBe('NOT_FOUND_ERROR')
    })

    it('deleting twice first returns 204 then 404', async () => {
      const board = await createBoard()

      const first = await request(app).delete(`${BASE_URL}/${board.id}`)
      expect(first.status).toBe(204)

      const second = await request(app).delete(`${BASE_URL}/${board.id}`)
      expect(second.status).toBe(404)
    })
  })
})
