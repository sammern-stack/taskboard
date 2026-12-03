import { createBrowserRouter, Navigate } from 'react-router'
import { AppLayout } from './layout/AppLayout'
import { NotFoundPage } from './pages/NotFoundPage'
import { RouteErrorPage } from './pages/RouteErrorPage'
import { BoardsPage } from '@/features/boards/pages/BoardsPage'
import { BoardDetailPage } from '@/features/boards/pages/BoardDetailPage'
import { boardsLoader } from '@/features/boards/pages/boardsLoader'
import { BoardsSkeleton } from '@/features/boards/pages/boardsSkeleton'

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
            Component: BoardsPage,
            loader: boardsLoader,
            HydrateFallback: BoardsSkeleton
          },
          { path: 'boards/:boardId', Component: BoardDetailPage },
          { path: '*', Component: NotFoundPage }
        ]
      }
    ]
  }
])
