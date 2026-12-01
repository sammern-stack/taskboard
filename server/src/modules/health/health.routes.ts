import { Router } from 'express'

const isReady = async (
  check: () => Promise<boolean>,
  timeoutMs: number
): Promise<boolean> => {
  let timer: NodeJS.Timeout | undefined

  const timeout = new Promise<boolean>((resolve) => {
    timer = setTimeout(() => resolve(false), timeoutMs)
  })

  try {
    return await Promise.race([
      Promise.resolve()
        .then(check)
        .catch(() => false),
      timeout
    ])
  } finally {
    clearTimeout(timer)
  }
}

export const createHealthRouter = ({
  checkDatabase,
  timeoutMs = 2000
}: {
  checkDatabase: () => Promise<boolean>
  timeoutMs?: number
}) => {
  const router = Router()

  router.get('/health', (_req, res) => {
    res.set('Cache-Control', 'no-store')
    res.status(200).json({ status: 'ok' })
  })

  router.get('/ready', async (_req, res) => {
    res.set('Cache-Control', 'no-store')
    const ready = await isReady(checkDatabase, timeoutMs)
    res.status(ready ? 200 : 503).json({
      status: ready ? 'ok' : 'unavailable',
      checks: { database: ready ? 'up' : 'down' }
    })
  })

  return router
}
