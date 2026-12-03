import { Link, useParams } from 'react-router'

export const BoardDetailPage = () => {
  const { boardId } = useParams<{ boardId: string }>()

  return (
    <section>
      <Link to="/boards">{'<- All boards'}</Link>
      <h1>Board {boardId}</h1>
    </section>
  )
}
