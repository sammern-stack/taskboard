import { Link } from 'react-router'
import styles from './BoardsPage.module.scss'

const placeholderBoards = [
  { id: '1', name: 'Website relaunch' },
  { id: '2', name: 'Mobile app' },
  { id: '3', name: 'Q1 planning' }
]

export const BoardsPage = () => {
  return (
    <section>
      <h1>Boards</h1>
      <ul className={styles.grid}>
        {placeholderBoards.map((board) => (
          <li key={board.id}>
            <Link to={`/boards/${board.id}`} className={styles.card}>
              {board.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
