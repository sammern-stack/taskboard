import type { LoaderFunctionArgs } from 'react-router'
import { getBoard } from '../api/boards.api'

export const boardLoader = async ({ request, params }: LoaderFunctionArgs) => {
  const { boardId } = params
  if (!boardId) {
    throw new Error('boardLoader: missing :boardId in the route path')
  }

  const { data } = await getBoard(boardId, request.signal)
  return { board: data }
}
