import { afterAll, describe, expect, it, vi } from 'vitest'
import request from 'supertest'

describe('API documentation in production', () => {
  afterAll(() => vi.unstubAllEnvs())

  it('does not expose documentation or assets', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    const { default: app } = await import('./app.js')

    for (const path of [
      '/api/docs',
      '/api/docs/',
      '/api/docs/openapi.json',
      '/api/docs/swagger-ui-init.js',
      '/api/docs/swagger-ui.css'
    ]) {
      const res = await request(app).get(path)
      expect(res.status, path).toBe(404)
    }
  })
})
