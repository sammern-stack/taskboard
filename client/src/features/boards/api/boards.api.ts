import { getJson } from '@/shared/api/http'
import type { ListResponse, ItemResponse } from '@/shared/api/types'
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

export const getBoard = (boardId: string, signal?: AbortSignal) => {
  return getJson<ItemResponse<Board>>(`/boards/${boardId}`, signal)
}
