import { describe, it, expect } from 'vitest'
import request from 'supertest'
import express from 'express'
import app from './app.js'
import { errorHandler } from './shared/middleware/errorHandler.js'
import { ServiceUnavailableError } from './shared/errors/customErrors.js'
import { buildOpenApiDocument } from './docs/openapi.js'

describe('API documentation', () => {
  it('serves the OpenAPI document as JSON outside production', async () => {
    const res = await request(app).get('/api/docs/openapi.json')

    expect(res.status).toBe(200)
    expect(res.type).toBe('application/json')
    expect(res.body).toEqual(buildOpenApiDocument())
  })

  it('serves the interactive documentation and its assets outside production', async () => {
    const res = await request(app).get('/api/docs').redirects(1)

    expect(res.status).toBe(200)
    expect(res.type).toBe('text/html')
    expect(res.text).toContain('swagger-ui-init.js')

    const init = await request(app).get('/api/docs/swagger-ui-init.js')
    expect(init.status).toBe(200)
    expect(init.text).toContain('Taskboard API')

    const css = await request(app).get('/api/docs/swagger-ui.css')
    expect(css.status).toBe(200)
  })
})

describe('GET /api/health', () => {
  it('api status is ok with 200 code', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })
})

describe('GET /unknown-route', () => {
  it('return 404 with correct error shape', async () => {
    const res = await request(app).get('/api/unknown-route')
    expect(res.status).toBe(404)
    expect(res.body.error).toEqual({
      code: 'NOT_FOUND_ERROR',
      message: "the route provided wasn't found",
      stack: expect.any(String)
    })
  })

  it('A NotFoundError returns its own status, code and message', async () => {
    const res = await request(app).get('/api/unknown-route')
    expect(res.status).toBe(404)
    expect(res.body.error).toMatchObject({
      code: 'NOT_FOUND_ERROR',
      message: expect.any(String)
    })
  })
})

describe('Plain Error responses', () => {
  it('should return 500 and no internal message', async () => {
    const testApp = express()

    testApp.get('/error', () => {
      throw new Error('error')
    })
    testApp.use(errorHandler)

    const res = await request(testApp).get('/error')
    expect(res.status).toBe(500)
    expect(res.headers['retry-after']).toBeUndefined()
    expect(res.body.error).toMatchObject({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Unknown Error'
    })
  })
})

describe('Service unavailable responses', () => {
  it('sets a default retry interval for a 503 error', async () => {
    const testApp = express()

    testApp.get('/error', () => {
      throw new ServiceUnavailableError('Service unavailable')
    })
    testApp.use(errorHandler)

    const res = await request(testApp).get('/error')
    expect(res.status).toBe(503)
    expect(res.headers['retry-after']).toBe('5')
  })

  it('preserves an existing retry interval for a 503 error', async () => {
    const testApp = express()

    testApp.get('/error', (_req, res) => {
      res.set('Retry-After', '120')
      throw new ServiceUnavailableError('Service unavailable')
    })
    testApp.use(errorHandler)

    const res = await request(testApp).get('/error')
    expect(res.status).toBe(503)
    expect(res.headers['retry-after']).toBe('120')
  })
})

describe('Malformed JSON when sent to a body-parsing route', () => {
  it('should return 400 with client friendly error code', async () => {
    const testApp = express()

    testApp.use(express.json())
    testApp.post('/invalid-json', (_req, res) => {
      res.status(200)
    })
    testApp.use(errorHandler)

    const res = await request(testApp)
      .post('/invalid-json')
      .set('Content-Type', 'application/json')
      .send('{"name": }')

    expect(res.status).toBe(400)
    expect(res.body.error).toMatchObject({
      code: 'INVALID_JSON',
      message: 'The request body contains invalid JSON'
    })
  })
})
