import type { FormEvent, ReactNode } from 'react'

import { Button, Loader } from '#/components/ui'
import { cn } from '#/utils/cn'

import styles from './group-form.module.css'

export interface GroupFormProps {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  submitLabel: string
  isSubmitting?: boolean
  submitDisabled?: boolean
  submitClassName?: string
  note?: string
  children: ReactNode
  className?: string
}

export const GroupForm = ({
  onSubmit,
  submitLabel,
  isSubmitting,
  submitDisabled,
  submitClassName,
  note,
  children,
  className,
}: GroupFormProps) => {
  return (
    <form className={cn(styles.form, className)} onSubmit={onSubmit} noValidate>
      {note && (
        <p className={styles.note}>
          <span aria-hidden="true" className="i-ph:info-bold" />
          <span>{note}</span>
        </p>
      )}
      <div className={styles.fields}>{children}</div>
      <div className={styles.actions}>
        <Button
          type="submit"
          className={submitClassName}
          disabled={isSubmitting || submitDisabled}
          aria-busy={isSubmitting}
        >
          {isSubmitting && <Loader />}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
