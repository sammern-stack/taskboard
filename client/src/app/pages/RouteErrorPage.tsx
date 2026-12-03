import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { ApiError } from '@/shared/api/http'
import styles from './RouteErrorPage.module.scss'

export const RouteErrorPage = () => {
  const error = useRouteError()

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <section className={styles.page}>
        <h1>Not Found</h1>
        <p>
          {typeof error.data === 'string'
            ? error.data
            : 'This page does not exist'}
        </p>
        <Link to="/boards">Back to boards</Link>
      </section>
    )
  }

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof ApiError
      ? `${error.message} (${error.code})`
      : error instanceof Error
        ? error.message
        : 'Unknown error'

  return (
    <section className={styles.page}>
      <h1>Something went wrong</h1>
      <p>{message}</p>
    </section>
  )
}
