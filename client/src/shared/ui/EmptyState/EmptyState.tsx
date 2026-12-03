import styles from './EmptyState.module.scss'

type EmptyStateProps = {
  message: string
}

export const EmptyState = ({ message }: EmptyStateProps) => {
  return <p className={styles.message}>{message}</p>
}
