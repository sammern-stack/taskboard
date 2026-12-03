import { BoardCardSkeleton } from '../BoardCard/BoardCardSkeleton'
import styles from './BoardList.module.scss'

const SKELETON_CARD_COUNT = 6

export const BoardListSkeleton = () => {
  return (
    <ul className={styles.list} aria-hidden="true">
      {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
        <li key={index}>
          <BoardCardSkeleton />
        </li>
      ))}
    </ul>
  )
}
