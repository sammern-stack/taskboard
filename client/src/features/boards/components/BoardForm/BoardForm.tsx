import { useId } from 'react'
import { Form, Link } from 'react-router'
import { BOARD_FORM_FIELDS } from './BoardForm.fields'
import styles from './BoardForm.module.scss'
import { FormField } from '@/shared/ui/FormField/FormField'
import type { ValidationErrors } from '@/shared/api/validation'
import {
  BOARD_DESC_MAX_LENGTH,
  BOARD_NAME_MAX_LENGTH
} from '../../boards.constants'
import { getInvalidProps } from '@/shared/ui/FormField/FormField.access'
import type { CreateBoardInput } from '../../boards.types'

type BoardFormProps = {
  cancelTo: string
  submitLabel: string
  pendingLabel: string
  defaultValues?: CreateBoardInput
  errors?: ValidationErrors
  isSubmitting?: boolean
}

export const BoardForm = ({
  cancelTo,
  errors,
  submitLabel,
  pendingLabel,
  defaultValues,
  isSubmitting = false
}: BoardFormProps) => {
  const id = useId()
  const nameId = `${id}-name`
  const descId = `${id}-description`
  const nameError = errors?.fields[BOARD_FORM_FIELDS.name]
  const descError = errors?.fields[BOARD_FORM_FIELDS.description]

  return (
    <Form method="post" className={styles.form}>
      {errors?.form && (
        <p role="alert" className={styles.formError}>
          {errors.form}
        </p>
      )}

      <FormField label="Name" htmlFor={nameId} error={nameError}>
        <input
          id={nameId}
          name={BOARD_FORM_FIELDS.name}
          defaultValue={defaultValues?.name}
          className={styles.control}
          maxLength={BOARD_NAME_MAX_LENGTH}
          required
          {...getInvalidProps(nameId, nameError)}
        />
      </FormField>

      <FormField label="Description" htmlFor={descId} error={descError}>
        <textarea
          id={descId}
          name={BOARD_FORM_FIELDS.description}
          defaultValue={defaultValues?.description}
          className={styles.textarea}
          rows={3}
          maxLength={BOARD_DESC_MAX_LENGTH}
          {...getInvalidProps(descId, descError)}
        />
      </FormField>

      <div className={styles.actions}>
        <Link to={cancelTo} className={styles.cancel}>
          Cancel
        </Link>
        <button type="submit" className={styles.submit}>
          {isSubmitting ? pendingLabel : submitLabel}
        </button>
      </div>
    </Form>
  )
}
