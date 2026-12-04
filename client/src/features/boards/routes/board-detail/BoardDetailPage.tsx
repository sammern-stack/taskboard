import { Link } from 'react-router'
import { useBoard } from '../board/useBoard'
import { PageHeader } from '@/shared/ui/PageHeader/PageHeader'
import styles from './BoardDetailPage.module.scss'

export const BoardDetailPage = () => {
  const board = useBoard()

  return (
    <section>
      <Link to="/boards">{'<- All boards'}</Link>
      <PageHeader title={board.name} actions={<EditBoardLink />} />
      {board.description && (
        <p className={styles.description}>{board.description}</p>
      )}
    </section>
  )
}

const EditBoardLink = () => (
  <Link to="edit" className={styles.editLink}>
    Edit
  </Link>
)
