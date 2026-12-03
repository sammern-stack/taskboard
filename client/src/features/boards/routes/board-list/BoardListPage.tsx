import { useLoaderData } from 'react-router'
import { EmptyState } from '@/shared/ui/EmptyState/EmptyState'
import { Pagination } from '@/shared/ui/Pagination/Pagination'
import { BoardList } from '../../components/BoardList/BoardList'
import type { boardListLoader } from './boardList.loader'

export const BoardListPage = () => {
  const { boards, meta } = useLoaderData<typeof boardListLoader>()

  return (
    <section>
      <h1>Boards</h1>

      {boards.length === 0 ? (
        <EmptyState message="No boards yet." />
      ) : (
        <>
          <BoardList boards={boards} />
          <Pagination page={meta.page} totalPages={meta.totalPages} />
        </>
      )}
    </section>
  )
}
