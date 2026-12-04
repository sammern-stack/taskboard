import { useRouteLoaderData } from 'react-router'
import type { Board } from '../../boards.types'
import { BOARD_ROUTE_ID } from './board.constants'
import type { boardLoader } from './board.loader'

export const useBoard = (): Board => {
  const data = useRouteLoaderData<typeof boardLoader>(BOARD_ROUTE_ID)
  if (!data) {
    throw new Error('useBoard() must be used inside the board route')
  }
  return data.board
}
