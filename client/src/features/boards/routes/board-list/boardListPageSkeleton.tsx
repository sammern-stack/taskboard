import { BoardListSkeleton } from '../../components/BoardList/BoardListSkeleton'

export const BoardListPageSkeleton = () => {
  return (
    <section aria-busy="true" aria-label="Loading boards">
      <h1>Boards</h1>
      <BoardListSkeleton />
    </section>
  )
}
