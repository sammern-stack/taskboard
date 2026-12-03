import { Link } from 'react-router'
import styles from './Pagination.module.scss'

type PaginationProps = {
  page: number
  totalPages: number
}

export const Pagination = ({ page, totalPages }: PaginationProps) => {
  if (totalPages <= 1) return null

  const hasPrevious = page > 1
  const hasNext = page < totalPages

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      {hasPrevious ? (
        <Link to={`?page=${page - 1}`} className={styles.link}>
          {'<- Previous'}
        </Link>
      ) : (
        <span className={styles.link} aria-disabled="true">
          {'<- Previous'}
        </span>
      )}

      <span className={styles.status}>
        Page {page} of {totalPages}
      </span>

      {hasNext ? (
        <Link to={`?page=${page + 1}`} className={styles.link}>
          {'Next ->'}
        </Link>
      ) : (
        <span className={styles.link} aria-disabled="true">
          {'Next ->'}
        </span>
      )}
    </nav>
  )
}
