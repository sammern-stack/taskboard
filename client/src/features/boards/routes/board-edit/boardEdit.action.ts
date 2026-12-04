import { readText } from '@/shared/lib/formData'
import type { UpdateBoardInput } from '../../boards.types'
import { BOARD_FORM_FIELDS } from '../../components/BoardForm/BoardForm.fields'
import { redirect, type ActionFunctionArgs } from 'react-router'
import { updateBoard } from '../../api/boards.api'
import { isValidationError, toValidationErrors } from '@/shared/api/validation'
import { ApiError } from '@/shared/api/http'
import { throwBoardNotFound } from '../board/board.errors'

const toUpdateBoardInput = (formData: FormData): UpdateBoardInput => ({
  name: readText(formData, BOARD_FORM_FIELDS.name),
  description: readText(formData, BOARD_FORM_FIELDS.description)
})

export const boardEditAction = async ({
  request,
  params
}: ActionFunctionArgs) => {
  const { boardId } = params
  if (!boardId) {
    throw new Error('boardEditAction: missing :boardId in the route path')
  }

  const formData = await request.formData()
  const input = toUpdateBoardInput(formData)

  try {
    await updateBoard(boardId, input, request.signal)
    return redirect(`/boards/${boardId}`)
  } catch (error) {
    if (isValidationError(error)) {
      return { error: toValidationErrors(error) }
    }
    if (error instanceof ApiError && error.status === 404) throwBoardNotFound()
    throw error
  }
}
