import express from 'express'
import { pinoHttp } from 'pino-http'
import swaggerUi from 'swagger-ui-express'
import { errorHandler } from './shared/middleware/errorHandler.js'
import { NotFoundError } from './shared/errors/customErrors.js'
import { env } from './config/env.js'
import { pinoHttpOptions } from './config/pinoHttp.config.js'
import v1Routes from './routes/index.js'
import type { Request, Response, NextFunction } from 'express'
import { createHealthRouter } from './modules/health/health.routes.js'
import { isDatabaseReady } from './lib/database.js'
import { buildOpenApiDocument } from './docs/openapi.js'

const app = express()

app.use(pinoHttp(pinoHttpOptions))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

if (env.NODE_ENV !== 'production') {
  const document = buildOpenApiDocument()
  app.get('/api/docs/openapi.json', (_req, res) => res.json(document))
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(document, { swaggerOptions: { validatorUrl: null } })
  )
}

const healthRouter = createHealthRouter({
  checkDatabase: isDatabaseReady,
  timeoutMs: 2000
})
app.use('/api', healthRouter)

// Routes
app.use('/api/v1', v1Routes)

app.use((req: Request, _res: Response, next: NextFunction) => {
  if (!req.route) next(new NotFoundError("the route provided wasn't found"))
})
app.use(errorHandler)

export default app
