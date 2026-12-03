import { Link, useLoaderData } from 'react-router'
import { Pagination } from '@/shared/ui/Pagination/Pagination'
import type { boardListLoader } from './boardList.loader'
import styles from './BoardListPage.module.scss'

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium'
})

export const BoardListPage = () => {
  const { boards, meta } = useLoaderData<typeof boardListLoader>()

  return (
    <section>
      <h1>Boards</h1>

      {boards.length === 0 ? (
        <p className={styles.empty}>No boards yet.</p>
      ) : (
        <>
          <ul className={styles.grid}>
            {boards.map((board) => (
              <li key={board.id}>
                <Link to={`/boards/${board.id}`} className={styles.card}>
                  <h2 className={styles.cardTitle}>{board.name}</h2>
                  {board.description && (
                    <p className={styles.cardDescription}>
                      {board.description}
                    </p>
                  )}
                  <p className={styles.cardMeta}>
                    Updated{' '}
                    <time dateTime={board.updatedAt}>
                      {dateFormatter.format(new Date(board.updatedAt))}
                    </time>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination page={meta.page} totalPages={meta.totalPages} />
        </>
      )}
    </section>
  )
}
