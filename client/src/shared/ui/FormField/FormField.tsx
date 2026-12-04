import type { ReactNode } from 'react'
import styles from './FormField.module.scss'
import { getErrorId } from './FormField.access'

type FormFieldProps = {
  label: string
  htmlFor: string
  error?: string
  children: ReactNode
}

export function FormField({ label, htmlFor, error, children }: FormFieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={htmlFor} className={styles.label}>
        {label}
      </label>
      {children}
      {error && (
        <p id={getErrorId(htmlFor)} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
