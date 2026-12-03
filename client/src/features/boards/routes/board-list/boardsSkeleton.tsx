import styles from './BoardListPage.module.scss'

export const BoardListSkeleton = () => {
  return (
    <section aria-busy="true" aria-label="Loading boards">
      <h1>Boards</h1>
      <ul className={styles.grid}>
        {Array.from({ length: 6 }, (_, index) => (
          <li key={index}>
            <div className={styles.skeletonCard} />
          </li>
        ))}
      </ul>
    </section>
  )
}
