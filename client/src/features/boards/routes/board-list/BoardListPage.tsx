import { Link, useLoaderData } from 'react-router'
import { EmptyState } from '@/shared/ui/EmptyState/EmptyState'
import { Pagination } from '@/shared/ui/Pagination/Pagination'
import { BoardList } from '../../components/BoardList/BoardList'
import type { boardListLoader } from './boardList.loader'
import { PageHeader } from '@/shared/ui/PageHeader/PageHeader'
import styles from './BoardListPage.module.scss'

export const BoardListPage = () => {
  const { boards, meta } = useLoaderData<typeof boardListLoader>()

  return (
    <section>
      <PageHeader title="Boards" actions={<CreateBoardBtn />} />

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

const CreateBoardBtn = () => (
  <Link to="/boards/new" className={styles.newBoard}>
    New board
  </Link>
)
