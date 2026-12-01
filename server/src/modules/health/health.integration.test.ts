import { beforeAll, afterAll, describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../../app.js'
import { connectDatabase, disconnectDatabase } from '../../lib/database.js'
import { env } from '../../config/env.js'

beforeAll(async () => await connectDatabase(env.MONGODB_URI))
afterAll(async () => await disconnectDatabase())

describe('ready integration tests', () => {
  it('GET /api/ready returns 200 when db is connected', async () => {
    expect((await request(app).get('/api/ready')).status).toBe(200)
  })

  it('after disconnect /api/ready returns 503 and /api/health 200', async () => {
    await disconnectDatabase()

    const ready = await request(app).get('/api/ready')
    expect(ready.status).toBe(503)

    const health = await request(app).get('/api/health')
    expect(health.status).toBe(200)
  })
})
