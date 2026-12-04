import { PageHeader } from '@/shared/ui/PageHeader/PageHeader'
import { BoardListSkeleton } from '../../components/BoardList/BoardListSkeleton'

export const BoardListPageSkeleton = () => {
  return (
    <section aria-busy="true" aria-label="Loading boards">
      <PageHeader title="Boards" />
      <BoardListSkeleton />
    </section>
  )
}
