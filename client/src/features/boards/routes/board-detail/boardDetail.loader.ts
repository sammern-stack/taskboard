import { data, type LoaderFunctionArgs } from 'react-router'
import { getBoard } from '../../api/boards.api'
import { ApiError } from '@/shared/api/http'
import { isObjectId } from '@/shared/lib/objectId'

const notFound = (): never => {
  throw data('Board not found', { status: 404, statusText: 'Not Found' })
}

export const boardDetailLoader = async ({
  request,
  params
}: LoaderFunctionArgs) => {
  const { boardId } = params
  if (!boardId) {
    throw new Error('boardLoader: missing :boardId in the route path')
  }

  if (!isObjectId(boardId)) notFound()

  try {
    const { data: board } = await getBoard(boardId, request.signal)
    return { board }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }
}
