import styles from './BoardsPage.module.scss'

export const BoardsSkeleton = () => {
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
