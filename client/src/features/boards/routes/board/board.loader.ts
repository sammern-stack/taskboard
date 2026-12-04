import type { LoaderFunctionArgs } from 'react-router'
import { getBoard } from '../../api/boards.api'
import { ApiError } from '@/shared/api/http'
import { isObjectId } from '@/shared/lib/objectId'
import { throwBoardNotFound } from './board.errors'

export const boardLoader = async ({ request, params }: LoaderFunctionArgs) => {
  const { boardId } = params
  if (!boardId) {
    throw new Error('boardLoader: missing :boardId in the route path')
  }

  if (!isObjectId(boardId)) throwBoardNotFound()

  try {
    const { data: board } = await getBoard(boardId, request.signal)
    return { board }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) throwBoardNotFound()
    throw error
  }
}
