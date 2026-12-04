import type { RouteObject } from 'react-router'
import { BoardListPage } from './routes/board-list/BoardListPage'
import { BoardListPageSkeleton } from './routes/board-list/boardListPageSkeleton'
import { boardListLoader } from './routes/board-list/boardList.loader'
import { BoardDetailPage } from './routes/board-detail/BoardDetailPage'
import { boardLoader } from './routes/board/board.loader'
import { BoardCreatePage } from './routes/board-create/BoardCreatePage'
import { boardCreateAction } from './routes/board-create/boardCreate.action'
import { BOARD_ROUTE_ID } from './routes/board/board.constants'
import { BoardEditPage } from './routes/board-edit/BoardEditPage'
import { boardEditAction } from './routes/board-edit/boardEdit.action'
import { boardDeleteAction } from './routes/board-delete/boardDelete.action'

export const boardRoutes: RouteObject[] = [
  {
    path: 'boards',
    Component: BoardListPage,
    loader: boardListLoader,
    HydrateFallback: BoardListPageSkeleton
  },
  {
    id: BOARD_ROUTE_ID,
    path: 'boards/:boardId',
    loader: boardLoader,
    children: [
      { index: true, Component: BoardDetailPage },
      { path: 'edit', Component: BoardEditPage, action: boardEditAction },
      { path: 'destroy', action: boardDeleteAction }
    ]
  },
  {
    path: 'boards/new',
    Component: BoardCreatePage,
    action: boardCreateAction
  }
]
