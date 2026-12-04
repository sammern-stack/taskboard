export const readText = (formData: FormData, field: string): string => {
  const value = formData.get(field)
  return typeof value === 'string' ? value.trim() : ''
}
