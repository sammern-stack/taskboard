import { describe, it, expect } from 'vitest'
import express from 'express'
import request from 'supertest'
import { createHealthRouter } from './health.routes.js'

const buildApp = (checkDatabase: () => Promise<boolean>, timeoutMs = 100) => {
  const app = express()
  app.use('/api', createHealthRouter({ checkDatabase, timeoutMs }))
  return app
}

describe('health endpoints checks', () => {
  it('GET /api/health returns 200 with ok status', async () => {
    const healthCheck = await request(buildApp(async () => true)).get(
      '/api/health'
    )
    expect(healthCheck.status).toBe(200)
    expect(healthCheck.body).toEqual({ status: 'ok' })
  })

  it('GET /api/ready returns 200 when the check resolves true', async () => {
    const res = await request(buildApp(async () => true)).get('/api/ready')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      status: 'ok',
      checks: { database: 'up' }
    })
  })

  it('GET /api/ready returns 503 when the check resolves false', async () => {
    const res = await request(buildApp(async () => false)).get('/api/ready')
    expect(res.status).toBe(503)
    expect(res.body).toEqual({
      status: 'unavailable',
      checks: { database: 'down' }
    })
  })

  it('A check that rejects returns 503 with the same body', async () => {
    const app = buildApp(async () => {
      throw new Error('connection to db-host:27018 failed')
    })
    const res = await request(app).get('/api/ready')
    expect(res.status).toBe(503)
    expect(res.body).toEqual({
      status: 'unavailable',
      checks: { database: 'down' }
    })
  })

  it('A check that never settles returns 503 and the req takes under a sec', async () => {
    const app = buildApp(async () => new Promise(() => {}), 50)
    const start = performance.now()
    const res = await request(app).get('/api/ready')
    const elapsed = performance.now() - start
    expect(res.status).toBe(503)
    expect(elapsed).toBeGreaterThan(40)
    expect(elapsed).toBeLessThanOrEqual(1000)
  })

  it.each(['/api/health', '/api/ready'])(
    '%s sends Cache-Control: no-store',
    async (path) => {
      const res = await request(buildApp(async () => true)).get(path)
      expect(res.headers['cache-control']).toBe('no-store')
    }
  )

  it.each(['/api/health', '/api/ready'])(
    '%s sends Cache-Control: no-store',
    async (path) => {
      const res = await request(buildApp(async () => false)).get(path)
      expect(res.headers['cache-control']).toBe('no-store')
    }
  )
})
