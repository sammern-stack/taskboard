import { ApiError } from '@/shared/api/http'
import { redirect, type ActionFunctionArgs } from 'react-router'
import { deleteBoard } from '../../api/boards.api'
import { requireParam } from '@/shared/lib/requireParam'

const isAlreadyDeleted = (error: unknown): boolean => {
  return error instanceof ApiError && error.status === 404
}

export const boardDeleteAction = async ({
  request,
  params
}: ActionFunctionArgs) => {
  const boardId = requireParam(params, 'boardId')

  try {
    await deleteBoard(boardId, request.signal)
  } catch (error) {
    if (!isAlreadyDeleted(error)) throw error
  }

  return redirect('/boards')
}
