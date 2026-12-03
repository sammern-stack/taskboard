import type { RouteObject } from 'react-router'
import { BoardListPage } from './routes/board-list/BoardListPage'
import { BoardListPageSkeleton } from './routes/board-list/boardListPageSkeleton'
import { boardListLoader } from './routes/board-list/boardList.loader'
import { BoardDetailPage } from './routes/board-detail/BoardDetailPage'
import { boardDetailLoader } from './routes/board-detail/boardDetail.loader'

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
    loader: boardDetailLoader
  }
]
