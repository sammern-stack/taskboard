import { getJson } from '@/shared/api/http'
import type { ListResponse } from '@/shared/api/types'
import type { Board } from '../boards.types'

type ListBoardsParams = { page: number; limit: number }

export const listBoards = (
  { page, limit }: ListBoardsParams,
  signal?: AbortSignal
) => {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit)
  })
  return getJson<ListResponse<Board>>(`/boards?${query}`, signal)
}
