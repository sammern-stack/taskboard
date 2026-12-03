import { Link, useLoaderData } from 'react-router'
import type { boardDetailLoader } from './boardDetail.loader'

export const BoardDetailPage = () => {
  const { board } = useLoaderData<typeof boardDetailLoader>()

  return (
    <section>
      <Link to="/boards">{'<- All boards'}</Link>
      <h1>Board {board.name}</h1>
      {board.description && <p>{board.description}</p>}
    </section>
  )
}
