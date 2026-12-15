import type { LoaderFunctionArgs } from 'react-router'
import { getBoard } from '../../api/boards.api'
import { ApiError } from '@/shared/api/http'
import { isObjectId } from '@/shared/lib/objectId'
import { throwBoardNotFound } from './board.errors'
import { requireParam } from '@/shared/lib/requireParam'

export const boardLoader = async ({ request, params }: LoaderFunctionArgs) => {
  const boardId = requireParam(params, 'boardId')

  if (!isObjectId(boardId)) throwBoardNotFound()

  try {
    const { data: board } = await getBoard(boardId, request.signal)
    return { board }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) throwBoardNotFound()
    throw error
  }
}
