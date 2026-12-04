import type { FormEvent, ReactNode } from 'react'

import { Button, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'

import styles from './course-form.module.css'

export interface CourseFormProps {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  submitLabel: string
  isSubmitting?: boolean
  isSubmitDisabled?: boolean
  submitClassName?: string
  children: ReactNode
  className?: string
}

export const CourseForm = (props: CourseFormProps) => {
  return (
    <form className={cn(styles.form, props.className)} onSubmit={props.onSubmit} noValidate>
      <div className={styles.fields}>{props.children}</div>
      <div className={styles.actions}>
        <Button
          type="submit"
          className={props.submitClassName}
          disabled={props.isSubmitting || props.isSubmitDisabled}
          aria-busy={props.isSubmitting}
        >
          {!!props.isSubmitting && <Loader />}
          {props.submitLabel}
        </Button>
      </div>
    </form>
  )
}
