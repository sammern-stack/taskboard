export type PaginationMeta = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type ListResponse<T> = { data: T[]; meta: PaginationMeta }
export type ItemResponse<T> = { data: T }
