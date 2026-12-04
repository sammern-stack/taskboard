import { Link } from 'react-router'
import { useBoard } from '../board/useBoard'

export const BoardDetailPage = () => {
  const board = useBoard()

  return (
    <section>
      <Link to="/boards">{'<- All boards'}</Link>
      <h1>Board {board.name}</h1>
      {board.description && <p>{board.description}</p>}
    </section>
  )
}
