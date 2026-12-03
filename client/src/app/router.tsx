import { createBrowserRouter, Navigate } from 'react-router'
import { AppLayout } from './layout/AppLayout'
import { NotFoundPage } from './pages/NotFoundPage'
import { RouteErrorPage } from './pages/RouteErrorPage'
import { BoardListPage } from '@/features/boards/routes/board-list/BoardListPage'
import { BoardDetailPage } from '@/features/boards/routes/board-detail/BoardDetailPage'
import { boardListLoader } from '@/features/boards/routes/board-list/boardList.loader'
import { BoardListSkeleton } from '@/features/boards/routes/board-list/boardsSkeleton'
import { boardLoader } from '@/features/boards/routes/board-detail/boardDetail.loader'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: AppLayout,
    ErrorBoundary: RouteErrorPage,
    children: [
      {
        ErrorBoundary: RouteErrorPage,
        children: [
          { index: true, element: <Navigate to="/boards" replace /> },
          {
            path: 'boards',
            Component: BoardListPage,
            loader: boardListLoader,
            HydrateFallback: BoardListSkeleton
          },
          {
            path: 'boards/:boardId',
            Component: BoardDetailPage,
            loader: boardLoader
          },
          { path: '*', Component: NotFoundPage }
        ]
      }
    ]
  }
])
