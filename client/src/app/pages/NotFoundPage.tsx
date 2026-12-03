import { Link } from 'react-router'

export const NotFoundPage = () => {
  return (
    <section>
      <h1>Page not found</h1>
      <Link to="/boards">Back to boards</Link>
    </section>
  )
}
