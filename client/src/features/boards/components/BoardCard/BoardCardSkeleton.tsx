import styles from './BoardCard.module.scss'

export const BoardCardSkeleton = () => {
  return <div className={styles.skeleton} aria-hidden="true" />
}
