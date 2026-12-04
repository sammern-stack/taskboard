import { ApiError } from './http'

export type ValidationErrors = {
  fields: Record<string, string>
  form: string | null
}

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null
}

const firstMessage = (value: unknown): string | undefined => {
  return Array.isArray(value) && typeof value[0] === 'string'
    ? value[0]
    : undefined
}

export const isValidationError = (error: unknown): error is ApiError => {
  return error instanceof ApiError && error.code === 'VALIDATION_ERROR'
}

export const toValidationErrors = (error: ApiError): ValidationErrors => {
  const simple = isRecord(error.details) ? error.details.simple : undefined
  const fieldErrors = isRecord(simple) ? simple.fieldErrors : undefined
  const formErrors = isRecord(simple) ? simple.formErrors : undefined

  const fields: Record<string, string> = {}
  if (isRecord(fieldErrors)) {
    for (const [field, messages] of Object.entries(fieldErrors)) {
      const message = firstMessage(messages)
      if (message) fields[field] = message
    }
  }

  const hasFieldErrors = Object.keys(fields).length > 0
  return {
    fields,
    form: firstMessage(formErrors) ?? (hasFieldErrors ? null : error.message)
  }
}
