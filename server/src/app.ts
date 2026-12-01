import express from 'express'
import { pinoHttp } from 'pino-http'
import { errorHandler } from './shared/middleware/errorHandler.js'
import { NotFoundError } from './shared/errors/customErrors.js'
import { pinoHttpOptions } from './config/pinoHttp.config.js'
import v1Routes from './routes/index.js'
import type { Request, Response, NextFunction } from 'express'
import { createHealthRouter } from './modules/health/health.routes.js'
import { isDatabaseReady } from './lib/database.js'

const app = express()

app.use(pinoHttp(pinoHttpOptions))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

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
