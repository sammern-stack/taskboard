import { isRouteErrorResponse, useRouteError } from 'react-router'

export const RouteErrorPage = () => {
  const error = useRouteError()

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unknown error'

  return (
    <main style={{ padding: '2rem' }}>
      <h1>Something went wrong</h1>
      <p>{message}</p>
    </main>
  )
}
