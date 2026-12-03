import { Link } from 'react-router'
import { formatDate } from '@/shared/lib/formatDate'
import type { Board } from '../../boards.types'
import styles from './BoardCard.module.scss'

type BoardCardProps = {
  board: Board
}

export const BoardCard = ({ board }: BoardCardProps) => {
  return (
    <Link to={`/boards/${board.id}`} className={styles.card}>
      <h2 className={styles.title}>{board.name}</h2>
      {board.description && (
        <p className={styles.description}>{board.description}</p>
      )}
      <p className={styles.meta}>
        Updated{' '}
        <time dateTime={board.updatedAt}>{formatDate(board.updatedAt)}</time>
      </p>
    </Link>
  )
}
