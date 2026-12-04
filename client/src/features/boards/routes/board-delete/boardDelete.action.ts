import { ApiError } from '@/shared/api/http'
import { redirect, type ActionFunctionArgs } from 'react-router'
import { deleteBoard } from '../../api/boards.api'

const isAlreadyDeleted = (error: unknown): boolean => {
  return error instanceof ApiError && error.status === 404
}

export const boardDeleteAction = async ({
  request,
  params
}: ActionFunctionArgs) => {
  const { boardId } = params
  if (!boardId) {
    throw new Error('boardDeleteAction: missing :boardId in the route path')
  }

  try {
    await deleteBoard(boardId, request.signal)
  } catch (error) {
    if (!isAlreadyDeleted(error)) throw error
  }

  return redirect('/boards')
}
