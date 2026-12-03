const OBJECT_ID_PATTERN = /^[0-9a-f]{24}$/i

export const isObjectId = (id: string): boolean => {
  return OBJECT_ID_PATTERN.test(id)
}
