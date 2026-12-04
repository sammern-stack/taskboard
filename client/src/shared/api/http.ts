type ErrorBody = {
  error: { code: string; message: string; details?: unknown }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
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

const request = async <T>(
  path: string,
  { method = 'GET', body, signal }: RequestOptions
): Promise<T> => {
  const hasBody = body !== undefined

  const res = await fetch(`/api/v1${path}`, {
    method,
    signal,
    body: hasBody ? JSON.stringify(body) : undefined,
    headers: {
      Accept: 'application/json',
      ...(hasBody ? { 'Content-Type': 'application/json' } : {})
    }
  })

  const resBody: unknown = await res.json().catch(() => null)

  if (!res.ok) {
    if (isErrorBody(resBody)) {
      const { code, message, details } = resBody.error
      throw new ApiError(message, res.status, code, details)
    }
    throw new ApiError(`Request failed`, res.status, 'HTTP_ERROR')
  }

  return resBody as T
}

export const getJson = async <T>(
  path: string,
  signal?: AbortSignal
): Promise<T> => {
  return request<T>(path, { signal })
}

export const postJson = async <T>(
  path: string,
  body: unknown,
  signal?: AbortSignal
): Promise<T> => {
  return request<T>(path, { method: 'POST', body, signal })
}

export const patchJson = async <T>(
  path: string,
  body: unknown,
  signal?: AbortSignal
): Promise<T> => {
  return request<T>(path, { method: 'PATCH', body, signal })
}

export const deleteResource = async (
  path: string,
  signal?: AbortSignal
): Promise<void> => {
  await request<unknown>(path, { method: 'DELETE', signal })
}
