import type { RouteObject } from 'react-router'
import { BoardListPage } from './routes/board-list/BoardListPage'
import { BoardListPageSkeleton } from './routes/board-list/boardListPageSkeleton'
import { boardListLoader } from './routes/board-list/boardList.loader'
import { BoardDetailPage } from './routes/board-detail/BoardDetailPage'
import { boardLoader } from './routes/board/board.loader'
import { BoardCreatePage } from './routes/board-create/BoardCreatePage'
import { boardCreateAction } from './routes/board-create/boardCreate.action'

export const boardRoutes: RouteObject[] = [
  {
    path: 'boards',
    Component: BoardListPage,
    loader: boardListLoader,
    HydrateFallback: BoardListPageSkeleton
  },
  {
    path: 'boards/:boardId',
    Component: BoardDetailPage,
    loader: boardLoader
  },
  {
    path: 'boards/new',
    Component: BoardCreatePage,
    action: boardCreateAction
  }
]
