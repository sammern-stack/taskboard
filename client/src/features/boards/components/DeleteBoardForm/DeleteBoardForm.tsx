// components/DeleteBoardForm/DeleteBoardForm.tsx
import type { SubmitEvent } from 'react'
import { Form } from 'react-router'
import { useIsSubmitting } from '@/shared/hooks/useIsSubmitting'
import styles from './DeleteBoardForm.module.scss'

type DeleteBoardFormProps = {
  boardName: string
}

export const DeleteBoardForm = ({ boardName }: DeleteBoardFormProps) => {
  const isSubmitting = useIsSubmitting()

  const confirmDelete = (e: SubmitEvent<HTMLFormElement>) => {
    const confirmed = window.confirm(
      `Delete "${boardName}"? This cannot be undone.`
    )
    if (!confirmed) e.preventDefault()
  }

  return (
    <Form method="post" action="destroy" onSubmit={confirmDelete}>
      <button type="submit" className={styles.button} disabled={isSubmitting}>
        {isSubmitting ? 'Deleting...' : 'Delete'}
      </button>
    </Form>
  )
}
