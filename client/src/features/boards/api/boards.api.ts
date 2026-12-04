import { deleteResource, getJson, patchJson, postJson } from '@/shared/api/http'
import type { ListResponse, ItemResponse } from '@/shared/api/types'
import type { Board, CreateBoardInput, UpdateBoardInput } from '../boards.types'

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

export const createBoard = (input: CreateBoardInput, signal?: AbortSignal) => {
  return postJson<ItemResponse<Board>>('/boards', input, signal)
}

export const updateBoard = (
  boardId: string,
  input: UpdateBoardInput,
  signal?: AbortSignal
) => {
  return patchJson<ItemResponse<Board>>(`/boards/${boardId}`, input, signal)
}

export const deleteBoard = (boardId: string, signal?: AbortSignal) => {
  return deleteResource(`/boards/${boardId}`, signal)
}
