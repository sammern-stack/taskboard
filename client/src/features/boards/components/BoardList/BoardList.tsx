import type { Board } from '../../boards.types'
import { BoardCard } from '../BoardCard/BoardCard'
import styles from './BoardList.module.scss'

type BoardListProps = {
  boards: Board[]
}

export const BoardList = ({ boards }: BoardListProps) => {
  return (
    <ul className={styles.list}>
      {boards.map((board) => (
        <li key={board.id}>
          <BoardCard board={board} />
        </li>
      ))}
    </ul>
  )
}
