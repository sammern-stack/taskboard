import { Link } from 'react-router'
import { useBoard } from '../board/useBoard'
import { PageHeader } from '@/shared/ui/PageHeader/PageHeader'
import styles from './BoardDetailPage.module.scss'
import { DeleteBoardForm } from '../../components/DeleteBoardForm/DeleteBoardForm'

export const BoardDetailPage = () => {
  const board = useBoard()

  return (
    <section>
      <Link to="/boards" className={styles.back}>
        {'<-'} All boards
      </Link>
      <PageHeader
        title={board.name}
        actions={<BoardActions boardName={board.name} />}
      />
      {board.description && (
        <p className={styles.description}>{board.description}</p>
      )}
    </section>
  )
}

const BoardActions = ({ boardName }: { boardName: string }) => (
  <>
    <EditBoardLink />
    <DeleteBoardForm boardName={boardName} />
  </>
)

const EditBoardLink = () => (
  <Link to="edit" className={styles.editLink}>
    Edit
  </Link>
)
