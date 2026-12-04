import { data } from 'react-router'

export const throwBoardNotFound = (): never => {
  throw data('Board not found', { status: 404, statusText: 'Not found' })
}
