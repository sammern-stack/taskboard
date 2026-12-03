type ErrorBody = {
  error: { code: string; message: string; details?: unknown }
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: unknown

  constructor(
    message: string,
    status: number,
    code: string,
    details?: unknown
  ) {
    super(message)
    this.name = new.target.name
    this.status = status
    this.code = code
    this.details = details
  }
}

const isErrorBody = (body: unknown): body is ErrorBody => {
  if (typeof body !== 'object' || body === null || !('error' in body)) {
    return false
  }
  const { error } = body
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string' &&
    'message' in error &&
    typeof error.message === 'string'
  )
}

export const getJson = async <T>(
  path: string,
  signal?: AbortSignal
): Promise<T> => {
  const res = await fetch(`/api/v1${path}`, {
    signal,
    headers: { Accept: 'application/json' }
  })

  const body: unknown = await res.json().catch(() => null)

  if (!res.ok) {
    if (isErrorBody(body)) {
      const { message, code, details } = body.error
      throw new ApiError(message, res.status, code, details)
    }
    throw new ApiError(
      `Request failed with status ${res.status}`,
      res.status,
      'HTTP_ERROR'
    )
  }

  return body as T
}
