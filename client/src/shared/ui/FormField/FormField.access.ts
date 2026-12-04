export const getErrorId = (fieldId: string): string => {
  return `${fieldId}-error`
}

export const getInvalidProps = (fieldId: string, error: string | undefined) => {
  return {
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? getErrorId(fieldId) : undefined
  }
}
