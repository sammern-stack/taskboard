import { useId } from 'react'
import { Form, Link } from 'react-router'
import { BOARD_FORM_FIELDS } from './BoardForm.fields'
import styles from './BoardForm.module.scss'
import { FormField } from '@/shared/ui/FormField/FormField'

type BoardFormProps = {
  cancelTo: string
}

export const BoardForm = ({ cancelTo }: BoardFormProps) => {
  const id = useId()
  const nameId = `${id}-name`
  const descId = `${id}-description`

  return (
    <Form method="post" className={styles.form}>
      <FormField label="Name" htmlFor={nameId}>
        <input
          id="board-name"
          name={BOARD_FORM_FIELDS.name}
          className={styles.control}
          required
        />
      </FormField>

      <FormField label="Description" htmlFor={descId}>
        <textarea
          id={descId}
          name={BOARD_FORM_FIELDS.description}
          className={styles.textarea}
          rows={3}
        ></textarea>
      </FormField>

      <div className={styles.actions}>
        <Link to={cancelTo} className={styles.cancel}>
          Cancel
        </Link>
        <button type="submit" className={styles.submit}>
          Create board
        </button>
      </div>
    </Form>
  )
}
