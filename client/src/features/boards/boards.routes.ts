import type { RouteObject } from 'react-router'
import { BoardListPage } from './routes/board-list/BoardListPage'
import { BoardListSkeleton } from './routes/board-list/boardsSkeleton'
import { boardListLoader } from './routes/board-list/boardList.loader'
import { BoardDetailPage } from './routes/board-detail/BoardDetailPage'
import { boardDetailLoader } from './routes/board-detail/boardDetail.loader'

export const boardRoutes: RouteObject[] = [
  {
    path: 'boards',
    Component: BoardListPage,
    loader: boardListLoader,
    HydrateFallback: BoardListSkeleton
  },
  {
    path: 'boards/:boardId',
    Component: BoardDetailPage,
    loader: boardDetailLoader
  }
]
