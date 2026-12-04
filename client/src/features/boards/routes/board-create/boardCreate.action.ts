import { redirect, type ActionFunctionArgs } from 'react-router'
import type { CreateBoardInput } from '../../boards.types'
import { readText } from '@/shared/lib/formData'
import { BOARD_FORM_FIELDS } from '../../components/BoardForm/BoardForm.fields'
import { createBoard } from '../../api/boards.api'
import { isValidationError, toValidationErrors } from '@/shared/api/validation'

const toCreateBoardInput = (formData: FormData): CreateBoardInput => {
  const name = readText(formData, BOARD_FORM_FIELDS.name)
  const description = readText(formData, BOARD_FORM_FIELDS.description)
  return description ? { name, description } : { name }
}

export const boardCreateAction = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData()
  const input = toCreateBoardInput(formData)

  try {
    const { data: board } = await createBoard(input, request.signal)
    return redirect(`/boards/${board.id}`)
  } catch (error) {
    if (isValidationError(error)) {
      return { error: toValidationErrors(error) }
    }
    throw error
  }
}
